// Public outline only. Full lessons are delivered by the authenticated API.
export type PremiumPreview = {week:number,title:string,lessons:{id:string,title:string,questionCount:number}[]}
export const premiumPreviews:Record<"oss"|"cryptography",PremiumPreview[]> = {
  "oss": [
    {
      "week": 3,
      "title": "Журналы, мониторинг и анализ событий",
      "lessons": [
        {
          "id": "oss-w3-journal",
          "title": "Как работают системные журналы",
          "questionCount": 3
        },
        {
          "id": "oss-w3-correlation",
          "title": "Как связать события в одну картину",
          "questionCount": 3
        },
        {
          "id": "oss-w3-siem",
          "title": "Мониторинг, SIEM и обнаружение",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 4,
      "title": "Реагирование на инциденты и восстановление",
      "lessons": [
        {
          "id": "oss-w4-response",
          "title": "Этапы реагирования на инцидент",
          "questionCount": 3
        },
        {
          "id": "oss-w4-evidence",
          "title": "Сохранение доказательств и хронология",
          "questionCount": 3
        },
        {
          "id": "oss-w4-recovery",
          "title": "Резервные копии и проверка восстановления",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 5,
      "title": "Аутентификация, управление доступом и политики ОС",
      "lessons": [
        {
          "id": "oss-w5-auth",
          "title": "Как ОС проверяет пользователя",
          "questionCount": 3
        },
        {
          "id": "oss-w5-roles",
          "title": "Привилегии, роли и минимальный доступ",
          "questionCount": 3
        },
        {
          "id": "oss-w5-policy",
          "title": "DAC, MAC и политики AppArmor",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 6,
      "title": "Шифрование, безопасные коммуникации и защита учётных данных",
      "lessons": [
        {
          "id": "oss-w6-encryption",
          "title": "Шифрование данных на диске",
          "questionCount": 3
        },
        {
          "id": "oss-w6-tls",
          "title": "TLS, SSH и доверие к удалённому узлу",
          "questionCount": 3
        },
        {
          "id": "oss-w6-credentials",
          "title": "Хеши, соль и хранение паролей",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 7,
      "title": "Защита памяти, процессов и уменьшение риска эксплуатации",
      "lessons": [
        {
          "id": "oss-w7-process",
          "title": "Процессы и границы изоляции",
          "questionCount": 3
        },
        {
          "id": "oss-w7-memory",
          "title": "Ошибки памяти и защитные механизмы ASLR и NX",
          "questionCount": 3
        },
        {
          "id": "oss-w7-sandbox",
          "title": "Sandbox и ограничение возможностей процесса",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 8,
      "title": "Защита файловой системы и ресурсов Windows/Linux",
      "lessons": [
        {
          "id": "oss-w8-permissions",
          "title": "Владельцы файлов и права rwx",
          "questionCount": 3
        },
        {
          "id": "oss-w8-acl",
          "title": "ACL, umask и общие каталоги",
          "questionCount": 3
        },
        {
          "id": "oss-w8-storage",
          "title": "Системные файлы, точки монтирования и контроль ресурсов",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 9,
      "title": "Сеть ОС и межсетевой экран",
      "lessons": [
        {
          "id": "oss-w9-network",
          "title": "Как читать сетевое состояние хоста",
          "questionCount": 3
        },
        {
          "id": "oss-w9-sockets",
          "title": "Порты, слушающие службы и открытая поверхность",
          "questionCount": 3
        },
        {
          "id": "oss-w9-firewall",
          "title": "Правила firewall и проверка политики доступа",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 10,
      "title": "Оценка уязвимостей, укрепление ОС и обновления",
      "lessons": [
        {
          "id": "oss-w10-assessment",
          "title": "Проверка уязвимостей и приоритизация",
          "questionCount": 3
        },
        {
          "id": "oss-w10-hardening",
          "title": "Укрепление системы и безопасная конфигурация",
          "questionCount": 3
        },
        {
          "id": "oss-w10-patching",
          "title": "Обновления ОС и цикл проверки исправлений",
          "questionCount": 3
        }
      ]
    }
  ],
  "cryptography": [
    {
      "week": 3,
      "title": "Как AES делит данные на блоки",
      "lessons": [
        {
          "id": "aes",
          "title": "Как AES делит данные на блоки",
          "questionCount": 3
        },
        {
          "id": "key-lifecycle",
          "title": "Жизненный цикл симметричного ключа",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 4,
      "title": "Как заметить подмену сообщения",
      "lessons": [
        {
          "id": "aes-gcm",
          "title": "Как заметить подмену сообщения",
          "questionCount": 3
        },
        {
          "id": "aad",
          "title": "Защитить контекст сообщения с AAD",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 5,
      "title": "Как получить общий секрет",
      "lessons": [
        {
          "id": "key-exchange",
          "title": "Как получить общий секрет",
          "questionCount": 3
        },
        {
          "id": "session-keys",
          "title": "От общего секрета к ключам сеанса",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 6,
      "title": "Кто каким ключом пользуется в RSA",
      "lessons": [
        {
          "id": "rsa",
          "title": "Кто каким ключом пользуется в RSA",
          "questionCount": 3
        },
        {
          "id": "hybrid-envelope",
          "title": "Гибридное шифрование больших файлов",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 7,
      "title": "Хеш файла, HMAC и пароль",
      "lessons": [
        {
          "id": "hashing",
          "title": "Хеш файла, HMAC и пароль",
          "questionCount": 3
        },
        {
          "id": "trusted-digest",
          "title": "Проверка файла и доверие к источнику",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 8,
      "title": "Как проверить подпись диплома",
      "lessons": [
        {
          "id": "signatures",
          "title": "Как проверить подпись диплома",
          "questionCount": 3
        },
        {
          "id": "signed-context",
          "title": "Какие данные должна связывать подпись",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 9,
      "title": "Что происходит при входе по HTTPS",
      "lessons": [
        {
          "id": "tls",
          "title": "Что происходит при входе по HTTPS",
          "questionCount": 3
        },
        {
          "id": "certificate-chain",
          "title": "Разобрать ошибку сертификата",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 10,
      "title": "Почему верный платёж прошёл дважды",
      "lessons": [
        {
          "id": "replay",
          "title": "Почему верный платёж прошёл дважды",
          "questionCount": 3
        },
        {
          "id": "payment-state",
          "title": "Различать оплату и подтверждённый доступ",
          "questionCount": 3
        }
      ]
    }
  ]
}
