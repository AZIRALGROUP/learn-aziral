import type { CourseId } from './api'

// Public statements of the skills covered in each week of the course.
export const outcomes: Record<CourseId, { goal: string, highlights: string[], weeks: string[] }> = {
  oss: {
    goal: 'От обнаружения атаки до укрепления системы',
    highlights: [
      'Читать системные журналы и восстанавливать картину инцидента',
      'Разбираться в правах доступа, изоляции и защите процессов',
      'Анализировать сетевые службы и выбирать меры защиты ОС',
    ],
    weeks: [
      'Отличать аномалии от нормы, оценивать тяжесть уязвимостей и разбирать инцидент от первого сигнала до восстановления.',
      'Составлять план реагирования, сохранять доказательства и проверять восстановление.',
      'Выбирать права пользователей и политики доступа.',
      'Объяснять, как защищены данные, соединения и пароли.',
      'Разбираться в изоляции процессов и механизмах защиты памяти.',
      'Проверять владельцев файлов, разрешения и ACL.',
      'Определять доступные службы и оценивать правила межсетевого экрана.',
      'Выбирать приоритетные исправления и проверять безопасность конфигурации.',
    ],
  },
  cryptography: {
    goal: 'От шифрования сообщения до безопасного платежа',
    highlights: [
      'Разбираться в AES, RSA, обмене ключами и аутентификации сообщений',
      'Проверять целостность файлов, подписи и сертификаты',
      'Объяснять работу HTTPS и защиту от повторного платежа',
    ],
    weeks: [
      'Считать XOR, разбирать раунды Фейстеля и AES, проверять шифрование и PKCS#7 в Python.',
      'Разбираться в аутентифицированном шифровании и защищённом контексте.',
      'Объяснять обмен ключами и создание ключей сеанса.',
      'Выбирать ключи для RSA и объяснять гибридное шифрование.',
      'Различать хеширование, HMAC и проверку источника.',
      'Объяснять проверку подписи и связанного с ней контекста.',
      'Разбирать установление HTTPS-соединения и доверие к сертификатам.',
      'Находить сценарии повторного запроса и объяснять проверку состояния оплаты.',
    ],
  },
}

export const englishOutcomes: typeof outcomes = {
  oss: {
    goal: 'From detecting attacks to hardening the OS',
    highlights: [
      'Read system logs and reconstruct an incident.',
      'Apply access controls, process isolation and memory protection.',
      'Inspect network services and choose appropriate OS defenses.',
    ],
    weeks: [
      'Distinguish anomalies from normal activity, assess vulnerability severity and investigate an incident from first alert through recovery.',
      'Plan incident response, preserve evidence and verify recovery.',
      'Choose user privileges and access control policies.',
      'Explain how to protect data, connections and credentials.',
      'Understand process isolation and memory protection.',
      'Check file ownership, permissions and ACLs.',
      'Identify exposed services and assess firewall rules.',
      'Prioritize fixes and verify secure configuration.',
    ],
  },
  cryptography: {
    goal: 'From encrypting a message to securing a payment',
    highlights: [
      'Explain AES, RSA, key agreement and message authentication.',
      'Verify file integrity, digital signatures and certificates.',
      'Explain HTTPS and how to prevent duplicate payments.',
    ],
    weeks: [
      'Calculate XOR, trace Feistel and AES rounds, and check encryption and PKCS#7 in Python.',
      'Understand authenticated encryption and protected context.',
      'Explain key agreement and session key derivation.',
      'Identify the roles of RSA keys and explain hybrid encryption.',
      'Distinguish hashing, HMAC and source verification.',
      'Explain signature verification and how signatures bind context.',
      'Explain HTTPS connection setup and certificate trust.',
      'Identify replay scenarios and explain payment state checks.',
    ],
  },
}
