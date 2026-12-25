// Public outline only. Full lessons are delivered by the authenticated API.
export type PremiumPreview = {week:number,title:string,lessons:{id:string,title:string,questionCount:number}[]}
export const premiumPreviews:Record<"oss"|"cryptography",PremiumPreview[]> = {
  "oss": [
    {
      "week": 3,
      "title": "Мониторинг, цифровая криминалистика и реагирование",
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
        },
        {
          "id": "oss-w3-baseline",
          "title": "Профили сети и серверов",
          "questionCount": 5
        },
        {
          "id": "oss-w3-cvss",
          "title": "CVSS 3.1, CVE и NVD",
          "questionCount": 5
        },
        {
          "id": "oss-w3-evidence",
          "title": "Цифровая криминалистика и сохранность доказательств",
          "questionCount": 5
        },
        {
          "id": "oss-w3-kill-chain",
          "title": "Cyber Kill Chain: от сигнала до подтверждённого ущерба",
          "questionCount": 4
        },
        {
          "id": "oss-w3-attribution",
          "title": "Атрибуция, MITRE ATT&CK и модель Diamond",
          "questionCount": 5
        },
        {
          "id": "oss-w3-response",
          "title": "Incident Response: от подготовки до разбора",
          "questionCount": 5
        },
        {
          "id": "oss-w3-case",
          "title": "Итоговая практика: расследование инцидента в учебном портале",
          "questionCount": 5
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
      "title": "Симметричное шифрование, Фейстель и AES",
      "lessons": [
        {
          "id": "w3-shared-key-xor",
          "title": "Один общий ключ и операция XOR",
          "questionCount": 3
        },
        {
          "id": "w3-feistel-des",
          "title": "Раунд Фейстеля и место DES",
          "questionCount": 3
        },
        {
          "id": "aes",
          "title": "Как AES делит данные на блоки",
          "questionCount": 3
        },
        {
          "id": "w3-aes-rounds-python",
          "title": "Четыре операции AES и проверка в Python",
          "questionCount": 3
        },
        {
          "id": "w3-pkcs7-padding",
          "title": "PKCS#7 и когда нужен padding",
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

// English outline only. The protected lesson bodies are stored separately.
export const englishPremiumPreviews: typeof premiumPreviews = {
  "oss": [
    {
      "week": 3,
      "title": "Monitoring, digital forensics and incident response",
      "lessons": [
        {
          "id": "oss-w3-journal",
          "title": "How system logs work",
          "questionCount": 3
        },
        {
          "id": "oss-w3-correlation",
          "title": "Correlating related events",
          "questionCount": 3
        },
        {
          "id": "oss-w3-siem",
          "title": "Monitoring, SIEM and detection",
          "questionCount": 3
        },
        {
          "id": "oss-w3-baseline",
          "title": "Network and server profiling",
          "questionCount": 5
        },
        {
          "id": "oss-w3-cvss",
          "title": "CVSS 3.1, CVE and NVD",
          "questionCount": 5
        },
        {
          "id": "oss-w3-evidence",
          "title": "Digital Forensics and Evidence Preservation",
          "questionCount": 5
        },
        {
          "id": "oss-w3-kill-chain",
          "title": "Cyber Kill Chain: From alert to confirmed impact",
          "questionCount": 4
        },
        {
          "id": "oss-w3-attribution",
          "title": "Attribution, MITRE ATT&CK, and the Diamond Model",
          "questionCount": 5
        },
        {
          "id": "oss-w3-response",
          "title": "Incident Response: From preparation to lessons learned",
          "questionCount": 5
        },
        {
          "id": "oss-w3-case",
          "title": "Final exercise: Investigating a learning portal incident",
          "questionCount": 5
        }
      ]
    },
    {
      "week": 4,
      "title": "Incident response and recovery",
      "lessons": [
        {
          "id": "oss-w4-response",
          "title": "Stages of incident response",
          "questionCount": 3
        },
        {
          "id": "oss-w4-evidence",
          "title": "Preserving evidence and reconstructing timelines",
          "questionCount": 3
        },
        {
          "id": "oss-w4-recovery",
          "title": "Backups and recovery verification",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 5,
      "title": "Authentication, access control and OS policies",
      "lessons": [
        {
          "id": "oss-w5-auth",
          "title": "How the OS authenticates users",
          "questionCount": 3
        },
        {
          "id": "oss-w5-roles",
          "title": "Privileges, roles and least privilege",
          "questionCount": 3
        },
        {
          "id": "oss-w5-policy",
          "title": "DAC, MAC and AppArmor policies",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 6,
      "title": "Encryption, secure communications and credential protection",
      "lessons": [
        {
          "id": "oss-w6-encryption",
          "title": "Encrypting data at rest",
          "questionCount": 3
        },
        {
          "id": "oss-w6-tls",
          "title": "TLS, SSH and trust in remote hosts",
          "questionCount": 3
        },
        {
          "id": "oss-w6-credentials",
          "title": "Hashes, salts and password storage",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 7,
      "title": "Memory protection, process isolation and exploitation risk",
      "lessons": [
        {
          "id": "oss-w7-process",
          "title": "Processes and isolation boundaries",
          "questionCount": 3
        },
        {
          "id": "oss-w7-memory",
          "title": "Memory errors and the ASLR and NX defenses",
          "questionCount": 3
        },
        {
          "id": "oss-w7-sandbox",
          "title": "Sandboxing and process restrictions",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 8,
      "title": "File system and resource protection in Windows and Linux",
      "lessons": [
        {
          "id": "oss-w8-permissions",
          "title": "File owners and rwx permissions",
          "questionCount": 3
        },
        {
          "id": "oss-w8-acl",
          "title": "ACLs, umask and shared directories",
          "questionCount": 3
        },
        {
          "id": "oss-w8-storage",
          "title": "System files, mount points and resource controls",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 9,
      "title": "Host networking and firewalls",
      "lessons": [
        {
          "id": "oss-w9-network",
          "title": "Reading a host’s network state",
          "questionCount": 3
        },
        {
          "id": "oss-w9-sockets",
          "title": "Ports, listening services and the attack surface",
          "questionCount": 3
        },
        {
          "id": "oss-w9-firewall",
          "title": "Firewall rules and access policy verification",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 10,
      "title": "Vulnerability assessment, OS hardening and updates",
      "lessons": [
        {
          "id": "oss-w10-assessment",
          "title": "Vulnerability assessment and prioritization",
          "questionCount": 3
        },
        {
          "id": "oss-w10-hardening",
          "title": "System hardening and secure configuration",
          "questionCount": 3
        },
        {
          "id": "oss-w10-patching",
          "title": "OS updates and patch verification",
          "questionCount": 3
        }
      ]
    }
  ],
  "cryptography": [
    {
      "week": 3,
      "title": "Symmetric encryption, Feistel and AES",
      "lessons": [
        {
          "id": "w3-shared-key-xor",
          "title": "One shared key and XOR",
          "questionCount": 3
        },
        {
          "id": "w3-feistel-des",
          "title": "A Feistel round and the role of DES",
          "questionCount": 3
        },
        {
          "id": "aes",
          "title": "How AES divides data into blocks",
          "questionCount": 3
        },
        {
          "id": "w3-aes-rounds-python",
          "title": "Four AES operations and a Python check",
          "questionCount": 3
        },
        {
          "id": "w3-pkcs7-padding",
          "title": "PKCS#7 and when to use padding",
          "questionCount": 3
        },
        {
          "id": "key-lifecycle",
          "title": "The symmetric key lifecycle",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 4,
      "title": "Authenticated encryption",
      "lessons": [
        {
          "id": "aes-gcm",
          "title": "How to detect message tampering",
          "questionCount": 3
        },
        {
          "id": "aad",
          "title": "Protecting message context with AAD",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 5,
      "title": "Key agreement and session keys",
      "lessons": [
        {
          "id": "key-exchange",
          "title": "How to establish a shared secret",
          "questionCount": 3
        },
        {
          "id": "session-keys",
          "title": "From a shared secret to session keys",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 6,
      "title": "RSA and hybrid encryption",
      "lessons": [
        {
          "id": "rsa",
          "title": "Which RSA key does what?",
          "questionCount": 3
        },
        {
          "id": "hybrid-envelope",
          "title": "Hybrid encryption for large files",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 7,
      "title": "Hashes, HMAC and passwords",
      "lessons": [
        {
          "id": "hashing",
          "title": "File hashes, HMAC and passwords",
          "questionCount": 3
        },
        {
          "id": "trusted-digest",
          "title": "Verifying a file and trusting its source",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 8,
      "title": "Digital signatures",
      "lessons": [
        {
          "id": "signatures",
          "title": "How to verify a diploma’s signature",
          "questionCount": 3
        },
        {
          "id": "signed-context",
          "title": "What a signature should bind",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 9,
      "title": "HTTPS and certificates",
      "lessons": [
        {
          "id": "tls",
          "title": "What happens when you connect over HTTPS?",
          "questionCount": 3
        },
        {
          "id": "certificate-chain",
          "title": "Diagnosing a certificate error",
          "questionCount": 3
        }
      ]
    },
    {
      "week": 10,
      "title": "Replay and payment state",
      "lessons": [
        {
          "id": "replay",
          "title": "Why did a valid payment go through twice?",
          "questionCount": 3
        },
        {
          "id": "payment-state",
          "title": "Distinguishing payment from confirmed access",
          "questionCount": 3
        }
      ]
    }
  ]
}
