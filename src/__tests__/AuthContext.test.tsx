import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('@/api/client', () => ({
  authApi: {
    me: vi.fn(),
    logout: vi.fn(),
  },
}))

import { authApi } from '@/api/client'
import { AuthProvider, useAuth, type User } from '@/app/contexts/AuthContext'

const mockedMe = vi.mocked(authApi.me)
const mockedLogout = vi.mocked(authApi.logout)

const TEST_USER: User = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
  role: 'user',
  username: 'alice',
  avatar: null,
  bio: null,
  notifications_enabled: 1,
}

function TestConsumer() {
  const { user, loading, logout, updateUser, sessionUnavailable, refetch } = useAuth()
  if (loading) return <div>loading</div>
  return (
    <div>
      <div data-testid="user">{user ? user.name : 'no user'}</div>
      {sessionUnavailable && <button onClick={() => void refetch()}>retry session</button>}
      <button onClick={() => void refetch()}>check session</button>
      <button onClick={logout}>logout</button>
      <button onClick={() => updateUser({ ...TEST_USER, name: 'Updated' })}>update</button>
    </div>
  )
}

function renderWithProvider() {
  return render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>,
  )
}

beforeEach(() => {
  mockedMe.mockReset()
  mockedLogout.mockReset()
  mockedLogout.mockResolvedValue({} as never)
  vi.stubGlobal('location', { href: '' })
})

describe('AuthProvider — initial load', () => {
  it('shows loading state before fetchMe resolves', () => {
    mockedMe.mockReturnValue(new Promise(() => {}))
    renderWithProvider()
    expect(screen.getByText('loading')).toBeInTheDocument()
  })

  it('sets user when fetchMe resolves successfully', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))
  })

  it('sets user to null when fetchMe rejects', async () => {
    mockedMe.mockRejectedValue(Object.assign(new Error('Unauthorized'), {status: 401}))
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('no user'))
    expect(screen.queryByRole('button', {name: 'retry session'})).not.toBeInTheDocument()
  })

  it('clears loading state after fetchMe resolves', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await waitFor(() => expect(screen.queryByText('loading')).not.toBeInTheDocument())
  })

  it('leaves the loading state and recovers from a temporary session failure', async () => {
    mockedMe.mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'))
      .mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await userEvent.click(await screen.findByRole('button', {name: 'retry session'}))
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))
    expect(screen.queryByRole('button', {name: 'retry session'})).not.toBeInTheDocument()
  })

  it('keeps the verified user on a gateway error and retries on focus', async () => {
    mockedMe.mockResolvedValueOnce(TEST_USER as never)
      .mockRejectedValueOnce(Object.assign(new Error('Bad gateway'), {status: 502}))
      .mockResolvedValueOnce({...TEST_USER, name: 'Alice recovered'} as never)
    renderWithProvider()
    await screen.findByText('Alice')
    await userEvent.click(screen.getByRole('button', {name: 'check session'}))
    await screen.findByRole('button', {name: 'retry session'})
    expect(screen.getByText('Alice')).toBeInTheDocument()
    act(() => { window.dispatchEvent(new Event('focus')) })
    await screen.findByText('Alice recovered')
    expect(screen.queryByRole('button', {name: 'retry session'})).not.toBeInTheDocument()
  })

  it('clears the previously verified user on a confirmed 401', async () => {
    mockedMe.mockResolvedValueOnce(TEST_USER as never)
      .mockRejectedValueOnce(Object.assign(new Error('No token'), {status: 401}))
    renderWithProvider()
    await screen.findByText('Alice')
    await userEvent.click(screen.getByRole('button', {name: 'check session'}))
    await screen.findByText('no user')
    expect(screen.queryByRole('button', {name: 'retry session'})).not.toBeInTheDocument()
  })
})

describe('AuthProvider — azr:banned event', () => {
  it('discards an in-flight success after a ban clears the session', async () => {
    let resolveUser!: (user: typeof TEST_USER) => void
    mockedMe.mockReturnValueOnce(new Promise(resolve => { resolveUser = resolve }))
    renderWithProvider()
    act(() => { window.dispatchEvent(new Event('azr:banned')) })
    await act(async () => { resolveUser(TEST_USER) })
    expect(screen.getByTestId('user')).toHaveTextContent('no user')
  })

  it('clears user when azr:banned event is fired', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))

    act(() => {
      window.dispatchEvent(new Event('azr:banned'))
    })

    expect(screen.getByTestId('user').textContent).toBe('no user')
  })

  it('does not crash when azr:banned fires with no user loaded', async () => {
    mockedMe.mockRejectedValue(new Error('no auth'))
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('no user'))

    act(() => {
      window.dispatchEvent(new Event('azr:banned'))
    })

    expect(screen.getByTestId('user').textContent).toBe('no user')
  })
})

describe('AuthProvider — logout', () => {
  it('clears user state immediately on logout', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))
    expect(screen.getByTestId('user').textContent).toBe('no user')
  })

  it('redirects to the main site on logout', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))
    expect(window.location.href).toBe('https://aziral.com')
  })

  it('still redirects even when authApi.logout rejects', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    mockedLogout.mockRejectedValue(new Error('Server error'))
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))
    expect(window.location.href).toBe('https://aziral.com')
  })
})

describe('AuthProvider — updateUser', () => {
  it('updates the user state when updateUser is called', async () => {
    mockedMe.mockResolvedValue(TEST_USER as never)
    renderWithProvider()
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Alice'))

    await userEvent.click(screen.getByRole('button', { name: 'update' }))
    expect(screen.getByTestId('user').textContent).toBe('Updated')
  })
})

describe('useAuth — outside provider', () => {
  it('throws when used outside AuthProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<TestConsumer />)).toThrow('useAuth must be used within AuthProvider')
    spy.mockRestore()
  })
})
