import type { Topic } from './model'
import type { Incident } from './labs'
import { exam } from './exam'

// English text overlays keep the canonical topic IDs and answer slots.
const content: {
  topics: Record<string, Omit<Topic, 'id' | 'pages' | 'english'>>
  incidents: Record<string, Incident>
  exam: string[]
} = {
  "topics": {
    "actors": {
      "title": "Who is attacking, and why?",
      "intro": "Two Wi-Fi networks at a café have the same name. One belongs to the café. Someone set up the other to trick visitors. How would you explain what is happening?",
      "steps": [
        "Threat actor is the person or group behind the attack. Evil twin is a fake Wi-Fi hotspot that pretends to be a familiar network. It's a way of attacking. The target could be data theft.",
        "Script kiddie uses off-the-shelf tools with little understanding of how they work. Hacktivist gets attention to an idea or protest. One word describes skills, the other one is motive.",
        "Cybercriminals often need money, government groups can engage in espionage or disrupt infrastructure, and technically, you can't be sure who's responsible.",
        "Physical devices are also at risk, such as the Stuxnet worm targeting industrial controllers, and home cameras and routers are also vulnerable, especially when the manufacturer has stopped releasing firmware patches."
      ],
      "example": "An attachment letter is the path to the user.\nRansomware blocks files - action.\nGetting a ransom is a possible motive.",
      "oral": "If the site stopped working during a protest, can hacktivists be blamed?",
      "answer": "No, we're seeing a site that's unavailable, and it could be a technical glitch, and the protest version needs to be backed up with data on the event and the motivations of the participants.",
      "questions": [
        [
          "Which term describes a fake hotspot impersonating a trusted Wi-Fi network?",
          "Evil twin",
          "Hacktivist",
          "Ransomware",
          "The Evil twin stands for a fake network, and the other variants describe a participant or a program."
        ],
        [
          "The group blocked the site in order to protest in public. Which term more accurately describes the motive?",
          "Hacktivism",
          "Industrial espionage",
          "Financial gain",
          "The protest points to a social purpose. We have no record of stealing secrets or demanding money."
        ],
        [
          "The camera works, but the manufacturer doesn't fix the firmware bugs anymore. Why is that a risk?",
          "Known vulnerabilities may remain open.",
          "Camera's definitely infected.",
          "The camera will lose its address at the next launch.",
          "Lack of support makes it difficult to address weaknesses, and infection must be identified separately."
        ]
      ]
    },
    "data": {
      "title": "What data was affected?",
      "intro": "The clinic reported a leak. One file contained names, diagnoses, and login details. How do you describe the damage more accurately?",
      "steps": [
        "PII (Personally Identifiable Information) is information that can identify a person directly or in combination with other data.",
        "PHI (Protected Health Information) - Protected health information related to a person, such as a record of his or her treatment.",
        "In the lecture, PSI (Personal Security Information) refers to access data, such as login and password. Categories can overlap.",
        "The damage depends on the asset, the client risks losing control of the account, the company may lose customer trust or the secret of the development, the failure of the power grid will affect the residents of the entire city."
      ],
      "example": "Name and Date of Birth → PII\nThe result of the analysis with the patient’s name → PHI and PII\nEntry data to the personal account → PSI",
      "oral": "How dangerous is a leak for a company if competitors have not stolen anything?",
      "answer": "Customers can stop trusting the company and leave, and the damage from losing trust is possible even if all trade secrets are kept safe.",
      "questions": [
        [
          "Which term in this lecture specifically refers to login credentials?",
          "PSI",
          "PHI",
          "IoT",
          "The PSI in this lecture refers to information for accessing a service."
        ],
        [
          "They published a diagnosis with the patient's name, and what label best reflects the medical nature of the data?",
          "PHI",
          "PSI",
          "Unspecified personally identifiable information",
          "Recording allows you to recognize the person, and PHI further clarifies the nature of the health information."
        ],
        [
          "The competitor got the company's unpublished technology.",
          "Competitive advantage",
          "Site availability",
          "Accuracy of customer records",
          "Leaking a secret can deprive a company of an advantage even when its systems are still working."
        ]
      ]
    },
    "windows": {
      "title": "Windows and Ubuntu from an analyst’s perspective",
      "intro": "You've got Ubuntu, and on the slide of the Windows teacher, start with a problem that the team is solving, and pick up an analog.",
      "steps": [
        "MS-DOS ran over the command line (CLI). Windows 1.0 added a graphical interface (GUI) on top of it. In the NT family, the OS itself manages the hardware. The command line is still available today.",
        "In GUI, look for programs through Start, running windows on the taskbar, file actions in the context menu. In cmd, dir, copy, ren and find commands correspond to the meaning of ls, cp, mv and grep in Ubuntu. The cd command changes the directory in both systems.",
        "Bitness affects address space. A 64-bit program requires a compatible processor and OS. An architecture like ARM64 or x86-64 is important to select a package.",
        "In Windows, netstat -abno shows connections that listen to ports, numerical addresses, programs and PIDs with sufficient permissions. On PID, you can find the process in Task Manager. Event Viewer shows the history of events. Event ID describes the type of event."
      ],
      "example": "Perform one line in Ubuntu\nuname -m\nps -p 1 -o pid,comm\njournalctl -b -n 5 --no-pager\n\nFrom the top down, you’ll get the architecture, the process name with PID 1 and the latest available entries of the current boot.",
      "oral": "There are two processes with the same name on the list. How do you figure out which one holds the connection?",
      "answer": "I'm going to cross-check the PID from the list of connections to the PID in the process list at the same time. The names may match, and the PID distinguishes the processes within the system. Once the process is complete, the number can be used again.",
      "questions": [
        [
          "Which Windows tool shows a history of security events?",
          "Event Viewer",
          "Task Manager",
          "File Explorer",
          "Event Viewer opens logs. Task Manager is useful when you need processes that are running right now."
        ],
        [
          "The teacher performed dir in cmd. How do I view the contents of the current directory in Ubuntu?",
          "ls",
          "pwd",
          "cd ..",
          "ls will list the files. pwd will show the path, and cd .. will move to the higher level."
        ],
        [
          "You can see the process number 2851 on netstat. What field do you look for in Task Manager?",
          "PID",
          "Event ID",
          "Port number",
          "It is the PID that connects the connection to the working process."
        ]
      ]
    },
    "controls": {
      "title": "Updates, policies and security tools",
      "intro": "The laptop already has antivirus. Why install updates and configure the network screen?",
      "steps": [
        "Patch fixes a bug in the program. In older versions of Windows, patch sets were bundled together in the Service Pack. It's important for an organization to check if updates have reached each computer.",
        "Local Security Policy sets the rules of a particular PC. In a domain, you can assign rules centrally. Password Policy sets the password requirements, Account Lockout Policy limits login attempts. Screen locking protects unattended session.",
        "Defender Antivirus checks programs and can send a suspicious file to quarantine.AppLocker limits what is allowed to run.",
        "Firewall checks incoming and outgoing traffic according to the rules, and an authorized connection can still deliver a dangerous file."
      ],
      "example": "In Ubuntu, run apt list --upgradable\nThe command will show the available updates to the local packet list. It does not install anything. If the list is outdated, the empty result does not guarantee the relevance of the system.",
      "oral": "What three mechanisms will help if a malicious file arrives through a permissioned site?",
      "answer": "An antivirus can recognize a file. A startup policy can prevent it from executing. Updating a vulnerable application reduces the chance that the file is using an already patched error.",
      "questions": [
        [
          "Which policy can temporarily lock an account after repeated failed sign-ins?",
          "Account Lockout Policy",
          "Password Policy",
          "AppLocker",
          "Blocking rules respond to failed logins. Password Policy sets the requirements for the password itself."
        ],
        [
          "The service is only needed within the organization. What will limit the external connections to it?",
          "Inbound traffic rule",
          "Manual antivirus check",
          "Screen lock policy",
          "The network screen can take into account the direction of the connection and the source of traffic."
        ],
        [
          "For an application error, a fix came out. How do you fix the bug itself on the PC?",
          "Install a patch and check the version",
          "Keep a copy of the data",
          "Enable launch audit",
          "Patch changes the code of the program. Copies help to recover, audit saves information about events."
        ]
      ]
    },
    "soc": {
      "title": "How a security operations center works",
      "intro": "Sensor detects suspicious traffic. How does one signal make a problem for an analyst?",
      "steps": [
        "Linux is an open source kernel that started in 1991, and it combines the kernel, programs, and package installation tools. Ubuntu is one of the distributions.",
        "At SOC (Security Operations Center), we value the ability to automate command-line analysis and customize the system for the task. In the lecture, Security Onion combines network analysis tools, and Sguil serves as the analyst console.",
        "IDS detects signs of intrusion. In Wireshark, you can look at individual recording packets, and you can use an isolated environment to monitor suspicious programs.",
        "The log manager collects records. SIEM correlates events from different sources; the filing system assigns the investigation to the specialist; a separate task is to check the protection with the permission of the owner (pentest), for which there are specialized distributions, such as Kali Linux."
      ],
      "example": "IDS spotted an anomaly → SIEM found events of the same device in the login → the analyst received the application and checked the time of events with the traffic record.",
      "oral": "Why do you need an analyst after an IDS signal?",
      "answer": "The rule could also work for a routine operation, where an analyst compares time, device, user and other data sources to see if a breach has occurred.",
      "questions": [
        [
          "Which tool helps inspect individual packets in an existing capture?",
          "Wireshark",
          "Ticketing system",
          "Package manager",
          "Wireshark parses network recording into packets and shows the fields of each protocol."
        ],
        [
          "You need to link logs, IDS messages, and network screen events.",
          "SIEM",
          "Text editor",
          "Antivirus",
          "SIEM is able to find connections between events in different systems."
        ],
        [
          "Analysts double-check one incident, so where is the best place to put a person in charge and record the result?",
          "In the ticketing system",
          "In the packet filter",
          "In an IDS rule set",
          "The application stores the performer, status and history of verification."
        ]
      ]
    },
    "shell": {
      "title": "The Ubuntu terminal, files and permissions",
      "intro": "Find the localhost line in the Ubuntu settings and find out who owns the file. You don't usually need to increase the rights to do that.",
      "steps": [
        "The terminal opens a input window. A shell, such as Bash, takes a command apart, performs an embedded function, or searches for a program along the path of PATH.",
        "pwd shows the current directory, ls its contents, cd changes the directory. mkdir creates a folder, cp copies, mv transfers or renames, rm deletes. cat displays text, grep selects lines, nano allows you to edit the file.",
        "In Linux, many resources have a file interface. /etc has settings; /etc/hosts records local correspondences of addresses and names; it's different rights to read a file and change it.",
        "In the output of ls -l, after the first character, there are three rights of the owner, group and others. r means reading, w - writing, x - execution for the file. chmod changes rights, chown - owner. sudo runs the authorized command on behalf of another user, usually root. su allows you to switch to another account."
      ],
      "example": "whoami\npwd\nls -l /etc/hosts\ngrep -w localhost /etc/hosts\n\nIf you see -rw-r-r--, the owner can read and write. The group and others can only read. Find the owner's name in the output.",
      "oral": "Why does grep find a line in /etc/hosts, even though the editor is not allowed to save the changes?",
      "answer": "Search requires reading. Save requires writing permission. The file is usually root-owned, and the average user only has reading.",
      "questions": [
        [
          "Which command changes file ownership?",
          "chown",
          "chmod",
          "whoami",
          "chown changes ownership. chmod is responsible for rights, whoami shows the current user."
        ],
        [
          "There's a thousand lines in the file. All you need is lines with the word localhost. Which command do you want?",
          "grep",
          "cat",
          "ls",
          "grep selects matching lines. cat gives the entire text by default."
        ],
        [
          "What rights does a group member have if he is not the owner and there are no additional ACLs?",
          "Just reading.",
          "Reading and writing",
          "No access.",
          "Divide the rights to rw-, r--- and ---. For a group, the average three is r--."
        ]
      ]
    },
    "services": {
      "title": "How a client finds a service by port",
      "intro": "One machine serves the site and the mail. How does it know which program to deliver the request to?",
      "steps": [
        "The client requests the resource, the server program provides the service, the browser acts as the client of the web server, one machine can perform both roles.",
        "The IP address helps deliver the packet to the node. The transport protocol and port number help the OS select the desired socket. The default number can be changed.",
        "Remember by destination. Web is HTTP 80 and HTTPS 443. Remote login is SSH 22 and Telnet 23. File transfer is FTP 21 for management and 20 for data in classical active mode, TFTP 69 for the first request.",
        "Mail - SMTP 25 between servers, POP3 110 and IMAP 143 to receive. Network - DNS 53 for names, DHCP 67/68 to configure IPv4, NTP 123 for time, SNMP 161/162 for management and notifications."
      ],
      "example": "In your Ubuntu, perform ss-ltn\nFind Local Address:Port. If you see 127.0.0.1:8080, this TCP socket only accepts requests through the local IPv4 interface. An empty list is also possible.",
      "oral": "Does port 443 prove that the connection is encrypted?",
      "answer": "443 is a standard HTTPS port, but the program can be configured to any port, so you need to check the protocol itself and the secure connection you have installed.",
      "questions": [
        [
          "Which service normally uses port 53 to resolve names?",
          "DNS",
          "DHCP",
          "NTP",
          "DNS helps you get an address by name. DHCP gives you network settings, NTP synchronizes the clock."
        ],
        [
          "A student opens a secure site without a port number in the address. What port is expected for HTTPS?",
          "443",
          "80",
          "22",
          "HTTPS typically uses 443. Port 80 refers to HTTP, port 22 to SSH."
        ],
        [
          "The schedule needs to synchronize the clock. Which pair to choose?",
          "NTP 123",
          "SNMP 161",
          "SMTP 25",
          "NTP is responsible for network time. SNMP is used for device management, SMTP is used for mail."
        ]
      ]
    },
    "cia": {
      "title": "What an OS protects and how to remember CIA",
      "intro": "Take one grade journal. Someone saw someone else's grade, changed it, or prevented you from opening the journal. These are three different violations.",
      "steps": [
        "The OS distributes memory and devices, switches processes and controls their access to resources. Isolation prevents one process from interfering with the work of the other; security errors can lead to remote code execution (RCE) or increased privileges.",
        "Confidentiality. Who has the right to read? Authentication checks identity, authorization determines permitted actions, encryption hides content from those who don't have a key.",
        "Integrity. Can we trust the data after the transfer? Hash is compared to a reference from a trusted source. Digital signature allows you to verify origin and integrity. Audit helps you understand the changes.",
        "Availability: Is it possible to get the service on time? The backup server will take the load on failure. From a verified copy, you can recover lost data."
      ],
      "example": "In Ubuntu, complete both teams.\nprintf A | sha256sum\nprintf a | sha256sum\n\nOne character has changed. Compare fingerprints. Matching a trusted reference helps verify content, but it doesn't hide it in itself.",
      "oral": "Someone read and changed the grades. The journal still opens. What's broken?",
      "answer": "Reading without permission violated confidentiality, swapping grades compromised integrity, and there's no sign of loss of accessibility in the description.",
      "questions": [
        [
          "Which CIA property is most directly supported by automatic failover?",
          "Availability",
          "Integrity",
          "Confidentiality",
          "The backup system continues to serve users after a failure."
        ],
        [
          "They downloaded the file and compared its hash to a trusted reference.",
          "Integrity",
          "Availability",
          "Confidentiality",
          "Comparison helps to notice the change in content."
        ],
        [
          "An employee opened someone else's register without permission and didn't change anything.",
          "Confidentiality",
          "Integrity",
          "Availability",
          "To violate confidentiality, it is enough to read the private data without permission."
        ]
      ]
    },
    "principles": {
      "title": "Eight security design principles and the TCB",
      "intro": "The viewer needs one document. Should he be able to read all your files just because you've run it?",
      "steps": [
        "Least authority (POLA) - grant only the necessary rights. Fail-safe defaults - by default, deny access until there is an explicit permission.",
        "Complete mediation: Verify every access to a protected resource; Privilege separation is the separation of powers, such as requiring the approval of a second employee for a critical operation.",
        "Economy of Mechanism: Make protection easy to verify; Least common mechanism reduces the number of common resources and mechanisms through which users can influence each other.",
        "Open design - protection should work, even if its principle is known. Psychological acceptability - a safe way of working should be convenient and understandable.",
        "Trusted Computing Base (TCB) - Components and data on which compliance with security rules depends, which should cover all relevant operations, allow validation and be protected from outside interference."
      ],
      "example": "The viewer has access only to read the selected PDF, the OS checks each new file opening, the viewer can not change the rules of verification.",
      "oral": "What is the difference between the Trust Model and the Threat Model?",
      "answer": "The trust model specifies which components of the defense depend on. The threat model describes what an adversary is capable of doing. For example, I trust kernel access verification and consider that an open document can be dangerous.",
      "questions": [
        [
          "Which principle requires an access check for every protected operation?",
          "Complete mediation",
          "Open design",
          "Economy of mechanism",
          "Complete mediation requires you to check all requests. One entry check does not cover follow-up actions."
        ],
        [
          "The viewer was given only to read the selected file. What principle did they apply?",
          "Least authority",
          "Privilege separation",
          "Open design",
          "The rights are limited to the minimum that a single program needs for its task."
        ],
        [
          "When the rights check fails, the system rejects the request. What's the name of the principle?",
          "Fail-safe defaults",
          "Psychological acceptability",
          "Least common mechanism",
          "Until permission is confirmed, access remains closed."
        ]
      ]
    },
    "stride": {
      "title": "Modeling threats to Ubuntu with STRIDE",
      "intro": "Imagine submitting a report via a browser to Ubuntu. Create a threat model for that action.",
      "steps": [
        "Define boundaries. Ubuntu Desktop has a Linux kernel, system services, shell, GNOME, and browser, and trace the report from the disk through the browser to the learning portal.",
        "Identify assets, threat sources and entry points, protect the report and account access, account fraud, user error, packet swapping and physical access, and login points include mail, downloads, USB and network services.",
        "STRIDE helps to remember six kinds of threats: S - Spoofing, identity substitution, T - Tampering, data modification, R - Repudiation, denial of an action that is difficult to prove without a reliable audit.",
        "I - Information disclosure, leakage of information. D - Denial of service, denial of service. E - Elevation of privilege, obtaining unnecessary authority.",
        "For each scenario, assess the probability and the damage. Set the measure and the method of verification. UFW filters traffic, AppArmor restricts applications, LUKS protects data on a closed encrypted volume. Check APT and Snap sources, install fixes. When you change the system, revise the model."
      ],
      "example": "The asset is a report. The threat is a file swap in the shared folder (T).\nThe measure is to limit the record.\nCheck in your Ubuntu - run ls -ld ~ and find out who has the right w to the home directory. For full output, check both the rights of the file itself and the additional ACLs.",
      "oral": "Why do you need an AppArmor if the drive is already LUKS protected?",
      "answer": "LUKS helps when a device is turned off. Once a volume is unlocked, applications can access the data. The AppArmor profile limits the actions of a particular program in the operating system.",
      "questions": [
        [
          "Which STRIDE category covers gaining administrator rights without permission?",
          "Elevation of privilege",
          "Repudiation",
          "Information disclosure",
          "The transition from ordinary to administrative rights means an increase in powers."
        ],
        [
          "The participant denied sending the report, and the journal did not record the author. Which category is more accurate?",
          "Repudiation",
          "Tampering",
          "Denial of service",
          "It's hard to prove who did the action, and there's no sign of file swapping or service failure."
        ],
        [
          "The biggest risk is stealing a laptop that's been turned off with reports, which will directly protect the contents of the disk?",
          "Encryption of the LUKS volume",
          "Filtering UFW traffic",
          "Login logging",
          "To read a closed encrypted volume, you need a key. Network rules won't protect the retrieved disk."
        ]
      ]
    },
    "platforms": {
      "title": "How to justify your choice of a secure OS",
      "intro": "The instructor asks which OS is the safest. Start with what you want to protect.",
      "steps": [
        "To separate work environments, Qubes OS uses virtual machines. Tails runs from USB for a private session and uses Tor. In Whonix, the network gateway is separated from the work environment in another virtual machine.",
        "For servers, support times, access control, and default settings are compared. Examples from the lecture are RHEL with SELinux, Ubuntu LTS with AppArmor, and extended support for UbunTU Pro, OpenBSD with a focus on code auditing.",
        "In specialized systems, the goals are different. In Android, SELinux provides mandatory access control. KasperskyOS uses a microkernel for embedded systems. Genode is a platform for creating isolated components.",
        "The answer formula is task, threat, defense mechanism, constraint. Consider hardware compatibility and who will support the system."
      ],
      "example": "The goal is to separate the personal and work environment.\nRisk: An infected application will read the work files.\nThe option is separate virtual machines.\nRestriction: Shared folders can loosen the insulation.",
      "oral": "Why do network connection privacy and application isolation require different measures?",
      "answer": "Connection privacy is about what the observer sees on the network, isolation restricts one program's access to another's data, and even a private connection won't restrict the application's rights on the disk.",
      "questions": [
        [
          "Which system separates a Tor gateway and a workstation into two virtual machines?",
          "Whonix",
          "Tails",
          "OpenBSD",
          "Whonix is divided into Gateway and Workstation."
        ],
        [
          "We need to explain the isolation of work environments with separate virtual machines in Qubes OS. What is the name of this approach?",
          "Compartmentalization",
          "Failover",
          "Event logging",
          "Separation into compartments limits the impact of problems in one environment on others."
        ],
        [
          "It's important for the server to have regular fixes. What's the first thing to compare?",
          "Term of support for the necessary packages",
          "Availability of the GNOME desktop",
          "Number of pre-installed editors",
          "The support period shows how long you can count on fixes for selected components."
        ]
      ]
    },
    "risk": {
      "title": "What are we protecting and what is at risk?",
      "intro": "And the link to the curriculum also opens up the assessments of the whole group, so how do you describe the problem to the administrator?",
      "steps": [
        "Asset is what's valuable. Here it's valuations. Threat is the ability to disclose them. Vulnerability is the lack of verification of rights.",
        "The attack surface includes all available data entry and exit points. The exploit is a way to exploit a particular weakness. The remote operates through the network, the local requires access to the system, such as an account.",
        "Risk depends on the probability of an event and the severity of the damage, so to choose a defense, compare its cost to what loss it will help prevent.",
        "You can give up a dangerous action (avoidance), reduce the risk (reduction), transfer some of the consequences to the other party (transfer) or consciously accept the residual risk (acceptance)."
      ],
      "example": "Remove the publication of ratings on the network → avoidance\nLeave access only to the owner and teacher → reduction",
      "oral": "If a university bought leak insurance, did it become harder to see other people's grades?",
      "answer": "No. Insurance transfers some of the cost to the insurer, and to close the vulnerability, the server must verify each user's eligibility to review the score.",
      "questions": [
        [
          "Which term covers all exposed points where an attacker could interact with a system?",
          "Attack surface",
          "Exploit",
          "Risk acceptance",
          "The attack surface covers all the interaction points available. The exploit refers to a particular weakness."
        ],
        [
          "We've kept access to the scores, but now you need a second factor when you log in.",
          "Reduced the risk of logging in with a stolen password",
          "Transferred the risk to the phone owner",
          "Completely abandoned online access",
          "The service works. One password is no longer enough to log in."
        ],
        [
          "The archive contains copies of publicly available materials, and the loss of copies was considered cheaper than protection, and deliberately left it as it was.",
          "Risk acceptance",
          "Risk avoidance",
          "Transfer of risk",
          "The decision was made after the loss was assessed. The activity continues, no one else takes over the cost."
        ]
      ]
    },
    "hackers": {
      "title": "How to distinguish actors by motive and authorization",
      "intro": "Two specialists found the same mistake, one was contracting, the other decided to test the system. How do you tell them apart?",
      "steps": [
        "White hat operates with the permission of the owner within agreed boundaries. Gray hat can violate these boundaries without intent to harm. Black hat uses access to harm or for illegal gain.",
        "Threat actor is a person or group that poses a threat. Script kiddie relies on ready-made tools without deep understanding. Vulnerability broker acts as an intermediary for the transmission of information about vulnerabilities.",
        "Cybercriminals are typically financially advantageous: Hacktivists seek social or political change; State-sponsored actors operate with government support, such as intelligence."
      ],
      "example": "“Pay for File Returns” is probably a financial motive.\n“I checked the site at the request of the owner” → specify what actions are allowed.",
      "oral": "Why doesn’t the phrase “I wanted to help” automatically make it ethical?",
      "answer": "What matters is the permission of the owner and the limits of the test, and even a useful finding does not in itself give you the right to test someone else's system.",
      "questions": [
        [
          "Which term describes an inexperienced attacker who relies on ready-made scripts?",
          "Script kiddie",
          "Vulnerability broker",
          "Security analyst",
          "The level of skill is important, and the broker is distinguished by his role as an intermediary."
        ],
        [
          "The group stated that its sole purpose was to protest against the law. What is the best motivation?",
          "Hacktivism",
          "Financial gain",
          "Corporate espionage",
          "The political protest points to hacktivism, no data sales or intelligence."
        ],
        [
          "The contract researcher only checked the training copy of the site and gave the report to the owner. What role is appropriate?",
          "White hat",
          "Gray hat",
          "Black hat",
          "Actions comply with permission and serve as protection."
        ]
      ]
    },
    "indicators": {
      "title": "IOC and IOA in the same incident",
      "intro": "The antivirus recognized the file, and the log showed how the program changed hundreds of documents in a minute. What does each source report?",
      "steps": [
        "The Indicator of Compromise (IOC) is an observable trace of a possible hack, which can be a hash of a known malicious file or an address related to an incident.",
        "The Indicator of Attack (IOA) is an action that identifies an attack attempt and its likely target. Look at the sequence of events and compare it to a normal job.",
        "Proven indicators are exchanged between organizations, as exemplified in the lecture by AIS from the US agency CISA. In the EU, ENISA helps with protection recommendations."
      ],
      "example": "The IOC matched the hash of the file.\nThe IOA program disables protection and massively changes documents.",
      "oral": "Why is the coincidence of a single IP address not enough to infer hacking?",
      "answer": "One address can serve a lot of sites, and you need to check the call time, the process, the purpose of the connection, and other traces on the device.",
      "questions": [
        [
          "Which finding is a typical IOC?",
          "A known malware file hash",
          "An attacker’s financial motive",
          "A planned security audit",
          "The hash can be matched to a specific file, and the motive and the plan to verify it doesn't give you any traces."
        ],
        [
          "The software suddenly turned off the security and started changing the files. What does this chain describe?",
          "IOA",
          "Risk insurance",
          "Access policy",
          "Observe behavior that may indicate an attack."
        ],
        [
          "The archiver changed hundreds of files at night. How do you check the alarm?",
          "Verify the time and process with the archiving schedule",
          "Declare the attack proved by the number of files",
          "Exclude all night events from observation",
          "The planned task may look similar. The context helps to distinguish it from the outside activity."
        ]
      ]
    },
    "tools": {
      "title": "What data does an analyst need?",
      "intro": "There's a network record and a copy of the disk, and different tools are needed to answer the question, \"What did the computer send?\" and to answer the questions, \"What was left on the disk?\"",
      "steps": [
        "A packet sniffer, such as Wireshark, displays network messages, and encrypted exchanges can display packet addresses and sizes, leaving content hidden.",
        "Digital forensics studies traces, such as changes to files on copies of a disk. Debugger helps you understand how a program works. Integrity control detects changes relative to the reference.",
        "The network scanner describes the services available, the vulnerability scanner looks for signs of known problems, its report requires verification, automation lowers the entry threshold, but the evaluation of the result is left to the specialist.",
        "Eavesdropping violates privacy; data modification violates integrity; loss of a key compromise compromise compromises secure communications."
      ],
      "example": "The alien read the message → leaked content.\nAlong the way, the amount of payment has changed - a violation of integrity.",
      "oral": "Why does having a packet analyzer on a laptop say nothing about the owner’s intentions?",
      "answer": "Analyzers are also used for diagnostics, and in order to assess the situation, it is important to know what exchange was studied and whether it was authorized.",
      "questions": [
        [
          "Which tool helps an analyst inspect a saved packet capture?",
          "Packet analyzer",
          "Disk encryption tool",
          "Source code debugger",
          "Packet recording contains network messages. It needs a network analyzer."
        ],
        [
          "After the failure, a copy of the disk was saved. We need to restore the chronology of the changes in the files.",
          "Digital forensics tools",
          "Packet analyzer",
          "Password manager",
          "Forensic tools help to study time stamps and other traces on the disk."
        ],
        [
          "The report lists a web service that's working. What's the rationale for that?",
          "The service is available from the checkpoint",
          "The service certainly has a known vulnerability.",
          "The content of the site has already been changed.",
          "The availability of the service in itself does not prove either a mistake in it or a hack."
        ]
      ]
    },
    "malware": {
      "title": "A virus, a worm or a Trojan?",
      "intro": "The word \"virus\" is often used to refer to any malware, and look for two things in the test: how it spreads and what it says it does.",
      "steps": [
        "A virus embeds a copy of itself into another file or program, and running an infected medium can activate the virus.",
        "The worm is able to propagate itself across the network, distinguishing between a weak spot, a propagation mechanism, and the action of malicious code.",
        "The Trojan horse looks useful. It can open remote access, transfer data, delete files, or disable protection, and a running program gains rights within its execution context.",
        "Code Red and SQL Slammer are examples of worms. For the SQL slammer bug, there was already a fix, and it's important to check which machines actually have it installed."
      ],
      "example": "A fake editor gives an outsider remote access.\nDisguise: Trojan horse. Action → remote access.",
      "oral": "How to distinguish the spread of a worm from its payload?",
      "answer": "Distribution explains how new copies come into being. The payload describes what malware does on an infected device. The word \"useful\" here is technical.",
      "questions": [
        [
          "Which malware inserts a copy of itself into another program?",
          "Virus",
          "Worm",
          "Spyware",
          "The key sign of the virus is infection of the carrier program."
        ],
        [
          "Once one computer is infected, the program itself is copied to other computers on the network. What property can you see?",
          "Self-spreading of the worm",
          "Cloaking a Trojan",
          "Keylogger key recording",
          "It's about self-distribution. It's not about camouflage and data collection."
        ],
        [
          "The user downloaded the game, and instead of the promised game, a hidden remote access was opened. What does the Trojan give away?",
          "Masquerading as a game",
          "Availability of a network connection",
          "File size",
          "The Trojan deceives the user about its purpose. Network access also happens in regular games."
        ]
      ]
    },
    "ransom": {
      "title": "Ransomware, spyware and false alarms",
      "intro": "In one case, the browser scares you with a message of infection; in another, the files are no longer opened and they require money to access them. What are the signs that you're seeing?",
      "steps": [
        "Ransomware locks the system or encrypts the data and demands a ransom. Individual backups with verified recovery reduce damage. Network segmentation restricts distribution.",
        "Scareware scares with a fictional threat and encourages dangerous action. Adware shows ads. Malware as a conduit is called malvertising.",
        "Spyware secretly collects information. Keylogger records keystrokes. Rootkit helps hide traces of presence in the system and maintain privileged access.",
        "Unexpected processes, unauthorized emails, disconnected protection and a sharp increase in load require verification, and a separate slowdown of the computer occurs with a conventional update."
      ],
      "example": "The advert “Find 900 Viruses, Buy a Cleanup Immediately!” is similar to scareware.\nDocuments are blocked, for recovery require money → similar to ransomware.",
      "oral": "Why a backup in a folder with the same write rights might not save you?",
      "answer": "A program with access to both folders can damage both the original and the copy, and you need an isolated copy from which you have already checked the recovery.",
      "questions": [
        [
          "Which program records keystrokes?",
          "Keylogger",
          "Adware",
          "Scareware",
          "Keystrokes are keystrokes. This is a characteristic function of a keylogger."
        ],
        [
          "There's encrypted documents on the computer, and what kind of advance measure directly helps you get your data back?",
          "Verified isolated copy",
          "Longer password from the mail",
          "New advertising filter",
          "A copy allows you to recover files. Password and filter can reduce the likelihood of some attacks before infection."
        ],
        [
          "The site says it's infected and it wants to buy the software. There's no other sign. What does it look like?",
          "Scareware",
          "Worm",
          "Keylogger",
          "It uses fear and haste, and the warning screen itself doesn't prove that the device has been infected."
        ]
      ]
    },
    "access": {
      "title": "Reconnaissance, access and interception",
      "intro": "The magazine shows interest in different services, and then successful entry. What conclusions can we draw at each stage?",
      "steps": [
        "Reconnaissance: Gathering information about the system, trying to figure out which nodes and services are available, can be a sign of intelligence, first rule out an agreed inventory.",
        "The purpose of an access attack is to gain someone else's rights or data. Password leaks and mistrust of another system create such an opportunity. DoS is designed to interfere with the service.",
        "In Man-in-the-Middle (MitM), the intermediary is between the parties and can intercept messages, and a secure connection to authenticate the server helps detect the spoof."
      ],
      "example": "Unknown was interested in the service → check the source.\nLog in with someone else’s account → check the actions in the session.",
      "oral": "Why doesn’t the mere fact of a successful login prove that the account holder was logged in?",
      "answer": "The system received the input data, which could have been accessed by an outsider, and it needed context, such as proof of ownership, device and time.",
      "questions": [
        [
          "Which attack involves an intermediary intercepting communication between two parties?",
          "Man-in-the-Middle",
          "Denial of Service",
          "Buffer overflow",
          "The mediator between the participants of the exchange is a distinctive feature of MitM."
        ],
        [
          "There are signs of collecting data on services without a validated login.",
          "Possible reconnaissance",
          "Proven session capture",
          "Confirmed database leak",
          "Gathering information can precede an attack. Other events are needed to infer access."
        ],
        [
          "An outsider entered the office with someone else's password and opened up his identity.",
          "Access attack",
          "Reconnaissance only",
          "Denial of Service",
          "An outsider has already gained access. There is no information about the unavailability of the service."
        ]
      ]
    },
    "social": {
      "title": "How to Recognize Social Engineering",
      "intro": "Your group and item are named in the letter, the sender asks you to confirm your entry via the link immediately, and the knowledge of the details does not confirm your identity.",
      "steps": [
        "Social engineering uses trust, fear or curiosity. Phishing is a deceptive message on behalf of a familiar source. Spear phishing is tailored to a specific destination. Spam is an unwanted mailing.",
        "Impersonation is impersonation. Pretexting is a fictional story that explains a request. Quid pro quo promises a service for information. Baiting uses a bait, like a flash drive found.",
        "Tailgating is a walkway behind a person with a pass. Shoulder surfing is a peek when entering data. Dumpster diving is a search for documents among waste.",
        "Stop and check the request through a familiar, independent channel, use the official portal or the number from the directory, report suspicious treatment to support."
      ],
      "example": "“I am from the dean’s office” - stated identity.\n“We need to check the lists before the exam.”\nOpen your own university portal.",
      "oral": "Why does replying to a suspicious email do a bad job of verifying the identity of the sender?",
      "answer": "The answer can go back to the same person, and an independent channel allows you to contact a real employee through known contacts.",
      "questions": [
        [
          "Which term describes following an authorized person through a restricted door?",
          "Tailgating",
          "Shoulder surfing",
          "Baiting",
          "Tailgating means a physical passage after an admitted person."
        ],
        [
          "It's written specifically for one student, and it's based on the student's retake, and it leads to a fake entry form. What's the more accurate term?",
          "Spear phishing",
          "Dumpster diving",
          "Shoulder surfing",
          "A sign of targeted phishing is the personalization of the message under the victim."
        ],
        [
          "There's an unknown flash drive on the table that says, \"Answers.\" What should I do?",
          "Hand it to the staff member in charge without plugging it in",
          "View the files on the training laptop",
          "Ask a friend to open it on their PC.",
          "It could be bait. Connecting an unknown device poses a risk to any of these computers."
        ]
      ]
    },
    "dos": {
      "title": "Why did the service stop responding?",
      "intro": "Before the project was completed, the portal stopped responding, which could be due to a regular influx of students, and how would you describe the attack if there was evidence of intent?",
      "steps": [
        "Denial of Service (DoS) is anti-accessibility.The service can run out of resources due to load or crash if a data processing error occurs.",
        "Distributed DoS (DDoS) is a type of DoS in which many sources work together. The number of visitors does not prove an attack.",
        "The infected node is called a zombie, the program that controls it is called a bot, and together these nodes form a botnet. C2 (command and control) coordinates their actions, the network operator is called the botmaster.",
        "The Mirai botnet affected Internet of Things (IoT) devices with standard login data, and unique passwords and updates are important even for cameras and routers."
      ],
      "example": "The same result is that the site is not available.\nPossible causes are a technical failure, a surge in demand or an attack, and the output needs monitoring data.",
      "oral": "What do DoS and DDoS have in common and what does the first D mean?",
      "answer": "Both attacks prevent legitimate users from accessing the service. The first D in DDoS stands for distributed -- the load is distributed across multiple sources.",
      "questions": [
        [
          "Which security property is the primary target of a DoS attack?",
          "Availability",
          "Integrity",
          "Confidentiality",
          "The user is deprived of access to the service. This is a violation of accessibility."
        ],
        [
          "Hundreds of infected cameras concurrently overload the site. What's the best name?",
          "DDoS",
          "Eavesdropping",
          "Data substitution",
          "The target is inaccessibility, and there are many sources. It's a distributed attack."
        ],
        [
          "The analyst found a group of devices under common malware control. What's the name of the whole group?",
          "Botnet",
          "Botmaster",
          "Payload",
          "Botnet is a network of infected nodes. Botmaster manages that network."
        ]
      ]
    },
    "memory": {
      "title": "Buffer overflows and gaps in monitoring",
      "intro": "There's a program crash in the log, but the network sensor didn't give an alarm. What data do you need to output?",
      "steps": [
        "Buffer overflow occurs when a program writes data beyond its boundary; neighboring data may be damaged and malfunctioned; protection involves checking boundaries and installing patches.",
        "When resource exhaustion runs out of memory, processor time, or other resources, an overloaded surveillance system can itself miss events.",
        "Evasion stands for detection evasion. Network sensors have limited visibility of encrypted traffic. Fragments and different data representations require consistent parsing of the protocol on the sensor and the end system.",
        "The proxy acts as an intermediary, and the rootkit can distort local information, and to detect attempts to spread access from one node to another (pivoting), they compare the logs of different devices."
      ],
      "example": "Write outside of dedicated memory → buffer overflow.\nThe program processed the correct queries, but took up all available memory → resource exhaustion.",
      "oral": "Why can't we just rule out an incident if there's no signal from a single sensor?",
      "answer": "The sensor sees some of the events, and it can be overloaded, and I'll match the time of the failure with the OS logs, the application logs, and the network, and check the sensor itself.",
      "questions": [
        [
          "What makes a write operation a buffer overflow?",
          "It goes beyond the allocated buffer",
          "It fills the last available byte exactly",
          "It uses a slow storage device",
          "Violation occurs when a memory area is outside the boundaries, and full filling within the boundaries is permissible."
        ],
        [
          "The service has taken up all the RAM, there's no record beyond the buffer. What do we know?",
          "Resource exhausted",
          "Buffer overflow confirmed",
          "Found rootkit",
          "Memory's gone. More information is needed to prove that a particular buffer has gone beyond."
        ],
        [
          "The network sensor lost events at the moment of failure. Where do you look for independent information?",
          "Apps and OS logs for the same period",
          "Only in the alarm counter of this sensor.",
          "In the list of future updates",
          "Sources on the device can save events that are not included in the network log."
        ]
      ]
    },
    "ip": {
      "title": "How to read IPv4 and IPv6 headers",
      "intro": "The numbers 6, 64 and 17 are in parsing, and without field names, they're ambiguous. First, figure out which field you're looking at.",
      "steps": [
        "IP operates at the network layer (Layer 3), transmits packets without prior connection and does not itself certify the sender. Version specifies the IP version. Each IPv4 address is 32 bits, IPv6 is 128 bits.",
        "In IPv4, IHL sets the header length in 32-bit words, a minimum of 5 words or 20 bytes. Total Length includes the entire packet up to 65,535 bytes; in IPv6, the base header takes 40 bytes, Payload Length counts the bytes after it, including extensions.",
        "IPv4 Protocol and IPv6 Next Header indicate what goes next. For TCP, code 6, for UDP 17. In IPv6, the extension header may be next. TTL in IPv4 and Hop Limit in IPv6 limit the number of transitions through routers.",
        "IPv4 uses Identification, Flags and Fragment Offset for fragmentation, and Header Checksum for header verification. IPv6 for fragmentation has a separate extension. Traffic Class corresponds to the DS field in IPv4, Flow Label tags the stream."
      ],
      "example": "IPv4 · IHL = 5 · Total Length = 100 bytes\nHeader = 5 × 4 = 20 bytes.\nAfter the header = 100 - 20 = 80 bytes, including the transport header.",
      "oral": "How do you compare the sizes of two packets if IPv4 has a total Length of 100 and IPv6 Payload Length is 100?",
      "answer": "The first packet takes 100 bytes. The second packet needs to add 40 bytes of the basic header to the specified length, and you get 140 bytes to it.",
      "questions": [
        [
          "Which IPv6 field serves the same purpose as IPv4 TTL?",
          "Hop Limit",
          "Flow Label",
          "Traffic Class",
          "Hop Limit decreases when forwarded by the router, which limits the life of the packet on the network."
        ],
        [
          "IPv4 has a packet length of 120 bytes, IHL is 6. How many bytes is left after the IP header?",
          "96",
          "114",
          "100",
          "IHL is given in four-byte words. We get 120 - 6 × 4 = 96 bytes."
        ],
        [
          "In an IPv4 packet, the Protocol field is 6. Which protocol follows IP?",
          "TCP",
          "UDP",
          "IPv6",
          "Code 6 in the Protocol field indicates TCP. The IP version is set by another field, Version."
        ]
      ]
    },
    "spoof": {
      "title": "ICMP, address spoofing and reflection",
      "intro": "The server gets a lot of responses, even though it didn't send the requests. Why is that possible?",
      "steps": [
        "ICMP reports network errors and helps diagnose. Echo Request and Echo Reply check response, Destination Unreachable reports unavailability, Time Exceeded reports limit expiration. IPv6 uses ICMPv6.",
        "Spoofing is the substitution of identifying data. In an IP packet, the sender's address is false. In blind spoofing, the senders don't see the response traffic; in non-blind, they see.",
        "In reflection, responses from third-party systems come to the victim. In amplification, the volume of responses exceeds the volume of the original queries. Both effects can combine, as in the historical example of Smurf.",
        "The MAC swapping is about the link layer. The switch links the MAC address to the port in the CAM table. Changing this anchoring requires verification. The fake DHCP service can give the device incorrect network settings."
      ],
      "example": "The answers go to the one who asked for nothing → reflection.\nThe total response to 800 KB for requests per 100 KB → eight-fold amplification.",
      "oral": "Does the lack of response to ping prove that the server is off?",
      "answer": "No, the diagnostic messages can be filtered, the route can be disrupted, and the service is checked separately.",
      "questions": [
        [
          "Which protocol reports network errors such as Time Exceeded in IPv4?",
          "ICMP",
          "DHCP",
          "TCP",
          "ICMP transmits diagnostic messages. DHCP provides network settings."
        ],
        [
          "There's no data on the size of the answer to the server. What's the effect here?",
          "Reflection",
          "Proven amplification",
          "Buffer overflow",
          "We know where the answers went. To estimate the gain, we need to compare the volumes."
        ],
        [
          "The switch noted the address movement between two ports in the CAM table. What address does it track?",
          "MAC",
          "IPv6",
          "IPv4",
          "The CAM table links the link layer address to the switch port, and the move can also be a normal reconnection."
        ]
      ]
    },
    "tcp": {
      "title": "The TCP three-way handshake and half-open connections",
      "intro": "The server responded to the connection request, but didn't get the last confirmation.",
      "steps": [
        "TCP transmits an orderly flow of bytes. Sequence numbers help restore order, confirmations (ACKs) and retransmission helps to cope with losses. Reception window limits the amount of data in the journey, given the capabilities of the recipient.",
        "When you establish a connection, the client sends SYN, the server responds to SYN-ACK, the client confirms the response with the ACK flag.",
        "In a SYN flood, the server can accumulate half-open connections, it waits for the last ACK, and there may not be enough room for new clients, which is a threat to availability.",
        "FIN reports the completion of sending in one direction. RST resets the connection. PSH is associated with the transfer of the received data to the application, URG indicates the importance of the urgent data pointer.",
        "When reset attacks, the session is terminated, and when session hijacking, an outsider intercepts the control of the current session, and the TCP handshake itself does not confirm the identity of the user."
      ],
      "example": "Client → SYN → Server\nClient ← SYN-ACK ← Server\nClient → ACK → Server\n\nAt the regular closing, FIN, ACK, FIN and ACK are often visible. Some flags may come together.",
      "oral": "What does half-open mean in the case of SYN flood and why does it bother others?",
      "answer": "The server received a SYN and responded to SYN-ACK. The last ACK didn't show up, and if there were a lot of expectations, the queue might fill up and new customers might find it difficult to connect.",
      "questions": [
        [
          "Which sequence establishes a typical TCP connection?",
          "SYN → SYN-ACK → ACK",
          "SYN → ACK → FIN",
          "FIN → SYN-ACK → RST",
          "Both parties agree on initial numbers. FIN refers to the completion of the transfer, RST refers to the reset."
        ],
        [
          "The server sent a lot of SYN-ACKs, but the last ACKs didn't show up. The queue is full. What does that fit with?",
          "SYN flood",
          "Normal connection closure",
          "Substitution of file content",
          "Unfinished handshakes accumulate, and in order to confirm an attack, you should also rule out a network failure."
        ],
        [
          "The connection is sharply dropped. Which flag reflects the reset?",
          "RST",
          "FIN",
          "PSH",
          "RST stands for reset. FIN means that the party is no longer going to send data. One RST does not yet prove an attack."
        ]
      ]
    },
    "udp": {
      "title": "When choosing UDP over TCP",
      "intro": "There's a piece of sound missing from the call, but the conversation goes on, and when you download the report, you can't lose the piece. Whose tasks are different?",
      "steps": [
        "UDP transmits individual messages (datagrams) without a connection. The header takes 8 bytes and contains two ports, a length and a checksum.",
        "UDP itself does not guarantee delivery, order, or retransmission; if necessary, an application or protocol on top of the UDP can add these properties. For audio, an outdated snippet is sometimes useless.",
        "UDP is found in voice communication (VoIP), DHCP, TFTP, and ordinary DNS queries. DNS can also use TCP. Neither UDP nor TCP encrypts content on their own.",
        "With UDP flooding, datagram streams can run out of bandwidth and processing resources, and advocates compare the volume of traffic to normal levels and check the availability of the service."
      ],
      "example": "TCP → The application receives an ordered stream of bytes.\nThe UDP app receives individual datagrams, which may come in a different order.",
      "oral": "Can an application on top of UDP provide reliable delivery?",
      "answer": "Yes. An application or auxiliary protocol can number messages, confirm receipts, and repeat lost messages. UDP doesn't have those features built in.",
      "questions": [
        [
          "Which service does TCP provide that UDP alone does not?",
          "Ordered byte delivery",
          "Port numbers",
          "Built-in data encryption",
          "Both protocols have ports. TCP organizes bytes, and neither has built-in encryption."
        ],
        [
          "Two UDP datagrams came in reverse order. Who should restore order if it's important?",
          "Application or protocol over UDP",
          "UDP itself by sequence numbers",
          "IP by TTL value",
          "UDP doesn't have built-in sequence numbers. TTL limits the number of transitions."
        ],
        [
          "The channel is overloaded with UDP datagrams. Which security target is affected in the first place?",
          "Availability",
          "Integrity of documents",
          "Password secrecy",
          "Overload interferes with normal communication. You can't tell from the volume of traffic that the data has been changed or read."
        ]
      ]
    },
    "oss-risk": {
      "title": "Threat, vulnerability or risk?",
      "intro": "The only copy is on the laptop. What's vulnerable here?",
      "steps": [
        "Asset is something you care about. Here it's the project itself.",
        "Threat is a possible event, such as a drive that might break.",
        "Vulnerability is a weak spot. The project doesn't have a second copy.",
        "Risk is measured by the probability of an event and the severity of its consequences."
      ],
      "example": "Failure without a copy of the entire project is lost\nAn hour ago, a maximum of an hour of work was lost.",
      "oral": "If you make a copy every night on a different device, what will change in risk?",
      "answer": "The damage will be reduced. The disk itself will break with the same probability. It's important to check that the copy opens.",
      "questions": [
        [
          "In the audience, anyone can open a rating log without entering. Where's the vulnerability?",
          "In the lack of an authorization check",
          "In the grades themselves",
          "In the possibility that grades could be leaked",
          "Valuations are an asset. Leakage is a possible event. Open access creates a weak spot."
        ],
        [
          "The probability of failure is the same. Where is the risk higher if both files exist in the same instance?",
          "The thesis that took six months",
          "The two-minute draft",
          "Risks are equal",
          "It's much more expensive to restore a diploma, and even with equal probability, the damage is different."
        ]
      ]
    },
    "oss-malware": {
      "title": "What gave the malware away?",
      "intro": "Instead of the promised photo editor, you got a program that locks files and demands a ransom. It has two names. Why?",
      "steps": [
        "The Trojan masquerades as a useful program, a ransomware that blocks access to data and demands a fee.",
        "The virus copies itself into other files, and the worm can spread itself across the network.",
        "Compromise Indicator (IOC) is a specific trace, such as a digital fingerprint of a known malicious file.",
        "The Attack Indicator (IOA) describes suspicious behavior. One sign still needs to be checked."
      ],
      "example": "It looks like a Trojan editor.\nRequires money for access to the ransomware",
      "oral": "An editor without a user command started changing hundreds of documents, is it an IOC or an IOA? What if the fingerprint of the file matched?",
      "answer": "Mass change is behavior, i.e. IOA. The matching fingerprint of a known malicious file is the IOC.",
      "questions": [
        [
          "The program itself is distributed over the network without a carrier file. Which term is more accurate?",
          "Worm",
          "Virus",
          "Trojan",
          "Self-breeding is characteristic of a worm, and the Trojan is recognized by its disguise."
        ],
        [
          "After the game starts, the laptop slows down.",
          "The reason still needs to be checked.",
          "It's definitely a virus.",
          "It's definitely an extortionist.",
          "Braking happens at normal loads, too. It doesn't indicate the specific type of program."
        ]
      ]
    },
    "oss-trust": {
      "title": "Letter from the dean's office",
      "intro": "They're telling you that they'll shut down the exam in ten minutes, and the letter contains your name, the group number, and a request for an emergency entry code.",
      "steps": [
        "Social engineering uses trust, fear, or haste to influence a person’s decision.",
        "Phishing is a deception through a message from a supposedly familiar source called spear phishing.",
        "Check the news through a well-known channel, open a bookmark portal or contact the dean's office by number from the directory."
      ],
      "example": "Name and group → address letter\nTime of 10 minutes → pressure\nRequest for a code - a reason to stop",
      "oral": "A classmate writes from a familiar account and asks for a code from SMS. How to check the request?",
      "answer": "Don't pass the code. Call a classmate at a number you already know, someone else might have used the account.",
      "questions": [
        [
          "What distinguishes spear phishing from mass phishers?",
          "The message was tailored to a specific recipient",
          "The message contains a link",
          "The sender asks for a quick reply",
          "For targeted mailings, information about a particular person or organization is selected."
        ],
        [
          "How to independently check the message about the transfer of the exam?",
          "Check the schedule in the official student portal",
          "Reply to the author of the same letter",
          "Evaluate the quality of the logo",
          "The portal, opened through its bookmark, allows you to check the information separately from the letter."
        ]
      ]
    },
    "oss-availability": {
      "title": "Why did you lose access to the exam?",
      "intro": "One minute before the test, the portal stopped answering, one student thinks it's an attack, another blames the flood of classmates. How do you figure it out?",
      "steps": [
        "It's called reconnaissance, and it's called access attack.",
        "If the purpose of the attack is to deprive users of access to the service, it is a denial of service (DoS).",
        "A distributed attack (DDoS) has many coordinated sources, and a group of infected devices under common control is called a botnet."
      ],
      "example": "The portal handles 100 requests per second.\nIt comes in 130 → in a second another 30 waiting.\nThe queue grows with the usual influx.",
      "oral": "At the same load, how many requests will accumulate in 5 seconds if the queue was empty and the requests were not canceled?",
      "answer": "In 5 seconds, you'll get 650 requests. The portal will process 500. It'll leave you with 150. You can't determine intent along the queue.",
      "questions": [
        [
          "What is impaired if grades are maintained but students cannot open a journal?",
          "Availability",
          "Integrity",
          "Confidentiality",
          "The problem is the availability of the service. There is no information about changes or disclosure of ratings."
        ],
        [
          "What is the first D in DDoS?",
          "Distributed - distributed",
          "Delayed - Delayed",
          "Data - data",
          "Multiple sources are involved in a distributed attack, and the duration of the failure is irrelevant."
        ]
      ]
    },
    "oss-ip": {
      "title": "Why doesn’t a packet loop forever?",
      "intro": "Because of an error, two routers send the same packet to each other. Why does it disappear?",
      "steps": [
        "IP helps deliver a packet to an address: IPv4 addresses are 32 bits long, IPv6 addresses are 128 bits long.",
        "In IPv4, the field is called TTL, in IPv6, it's called Hop Limit, and each router reduces the meter by one.",
        "At zero, the router drops the packet, and it can tell the sender through ICMP or ICMPv6 when the limit expires.",
        "The sender’s address can be substituted (spoofing), so one IP is not enough to confirm the identity."
      ],
      "example": "Start of TTL 3\nRouter A TTL 2\nRouter B TTL 1\nAgain A TTL 0 → stop",
      "oral": "The IPv6 packet was sent from Hop Limit 5. It reached the recipient through three routers. What's the limit?",
      "answer": "2. Each of the three routers subtracted one, and the recipient didn't forward the packet any further.",
      "questions": [
        [
          "The router received a packet with TTL 1 for forwarding to another network. What's going to happen?",
          "The packet is dropped",
          "TTL will return to its original value",
          "The packet is forwarded with TTL 0",
          "Once the TTL is reduced, it will be zero. You can't send the packet any further."
        ],
        [
          "What does ICMP Time Exceeded mean when TTL is exhausted?",
          "The packet has reached its hop limit",
          "Password expired",
          "Website rejects login",
          "ICMP reports a packet delivery error. Login check hasn't happened here yet."
        ]
      ]
    },
    "oss-transport": {
      "title": "Downloading a file or making a call?",
      "intro": "When you download a report, every byte is important. When you call, it's better to skip a piece of sound than to stop a conversation. How does that affect the choice of protocol?",
      "steps": [
        "TCP establishes a connection in three steps: the client offers to start (SYN), the server confirms and responds (SYn-ACK), the client confirms the response (ACK).",
        "TCP gives the application bytes in order. If a piece is lost, the sender repeats the transmission. This can add a delay.",
        "UDP sends individual messages without a built-in delivery warranty and order, and if you need a repeat, it is organized by the protocol on top of the UDP or the application itself."
      ],
      "example": "Sent 1, 2, 3, Block 2 lost.\nTCP waits for a repeat of 2 before issuing 3\nThe UDP app can get 1 and 3",
      "oral": "During the call, one sound came in two seconds late. Why would an app miss it?",
      "answer": "The moment of playback has passed. Late sound would interrupt the next sentence. For a file, skipping a piece of data would be a mistake.",
      "questions": [
        [
          "What step completes a conventional TCP connection after SYN and SYN-ACK?",
          "ACK client",
          "Another SYN.",
          "ICMP",
          "The client confirms the server's response. This is the third step of shaking hands."
        ],
        [
          "An application on UDP can recover lost data. How is that possible?",
          "Implement retransmission at the application layer over UDP",
          "UDP always repeats the transmission.",
          "IP guarantees delivery",
          "On top of UDP, you can add your own confirmations and repetitions, and UDP doesn't do them."
        ]
      ]
    }
  },
  "incidents": {
    "actors": {
      "title": "On-duty shift: who's behind it?",
      "mission": "There's been a number of unusual events in the training service, so you need to assess the participant's intent and verify the facts.",
      "stages": [
        {
          "evidence": "09:12 Request for payment\n09:14 Archive with documents not available\n09:15 Message demands ransom",
          "question": "Which motivation best explains the observed behavior?",
          "decisions": [
            {
              "label": "Financial gain",
              "correct": true,
              "feedback": "The ransom demand indicates probable extortion, and the identity and affiliation of the group is not yet known."
            },
            {
              "label": "Training check",
              "feedback": "There's no evidence of coordinated verification, money demands and data inaccessibility require investigation."
            },
            {
              "label": "State participation proved",
              "feedback": "More evidence is needed for such attribution, and the purpose and identity of the participant should be evaluated separately."
            }
          ]
        },
        {
          "evidence": "Application SEC-014\nApplicant: development department\nObject of verification: test server\nCheck window: 12:00-14:00",
          "question": "Another specialist asks for a scan of the test server, so what distinguishes a legal check?",
          "decisions": [
            {
              "label": "Scan the entire network if the tool is available",
              "feedback": "The availability of the tool does not give permission to check other devices."
            },
            {
              "label": "Confirm authorization and comply with agreed boundaries",
              "correct": true,
              "feedback": "Boundaries, agreed goals, and time define validation, and even a useful tool beyond the agreed scope can cause harm."
            },
            {
              "label": "It is enough to introduce yourself as a security specialist.",
              "feedback": "The position itself does not confirm the authority for a specific review."
            }
          ]
        }
      ],
      "takeaway": "Motivation is determined by grounds, and the validity of the verification depends on the explicit authorization and its limits."
    },
    "cia": {
      "title": "The case of the academic journal",
      "mission": "Examine two requests of users of the portal and determine which security purpose was violated.",
      "stages": [
        {
          "evidence": "18:22 The student opened someone else's register\n18:23 Downloaded a copy\nInitial estimates remain unchanged",
          "question": "What was hurt in the first place?",
          "decisions": [
            {
              "label": "Integrity (Integrity)",
              "feedback": "There's no sign of a change in the data. Pay attention to reading rights."
            },
            {
              "label": "Privacy (Confidentiality)",
              "correct": true,
              "feedback": "Personal data became available to those to whom it was not intended."
            },
            {
              "label": "Accessibility (Availability)",
              "feedback": "The portal and the documents are available. The problem is who read them."
            }
          ]
        },
        {
          "evidence": "19:04 Initial estimate: 74\n19:07 Rating in the database: 94\nThe teacher did not confirm the change.",
          "question": "What do I need to restore and verify now?",
          "decisions": [
            {
              "label": "Integrity and source of change",
              "correct": true,
              "feedback": "The correctness and origin of the record is important, and the history of the changes, the credentials and the confirmation of the teacher are checked."
            },
            {
              "label": "Availability by restarting the portal",
              "feedback": "The service responds. The restart won't fix any unauthorized edits."
            },
            {
              "label": "Confidentiality by hiding a new assessment",
              "feedback": "Hiding a record will not restore credibility to the changed data."
            }
          ]
        }
      ],
      "takeaway": "Remember CIA with three questions: Who read, who cheated, who lost access?"
    },
    "soc": {
      "title": "IDS Signal: Anxiety or Normal Work?",
      "mission": "You're on shift at SOC, before you escalate the event, match the sources and record the output.",
      "stages": [
        {
          "evidence": "14:01:20 IDS: abnormal traffic, host-17\n14:01:23 Engineer entrance, host-17\n14:00-14:10 Scheduled network inspection",
          "question": "Where should I start?",
          "decisions": [
            {
              "label": "Comparison of time, device and request for verification",
              "correct": true,
              "feedback": "A single signal does not prove an intrusion. Correlation helps to distinguish an expected activity from an event that requires escalation."
            },
            {
              "label": "Close all alarms based on schedule",
              "feedback": "The schedule explains some of the events, but must coincide with the specific device and actions."
            },
            {
              "label": "Remove traffic logs immediately",
              "feedback": "The journals are used as evidence, and the deletion interferes with the verification and restoration of chronology."
            }
          ]
        },
        {
          "evidence": "SIEM: events related to host-17\nApplication: inspection assigned to the engineer\nNetwork recording: not yet viewed",
          "question": "You have to read the specific packages, then you have to assign the analysis to the analyst. Which set is right?",
          "decisions": [
            {
              "label": "Package Manager and Antivirus",
              "feedback": "The packet manager is designed to install software. It does not replace the batch analyzer."
            },
            {
              "label": "Wireshark and the application system",
              "correct": true,
              "feedback": "Wireshark shows the contents of the captured packets within view of the recording, the application stores the performer and the result of the investigation."
            },
            {
              "label": "Only the number of alarms in IDS",
              "feedback": "The number of signals does not reveal packet fields and does not determine the person responsible."
            }
          ]
        }
      ],
      "takeaway": "In the SOC, the signal starts matching sources, verifying evidence, and recording output."
    },
    "shell": {
      "title": "Ubuntu Console: Who Can Change the File?",
      "mission": "In this simulation, you're working with an analyst account, and figure out why one team is allowed and the other is not.",
      "stages": [
        {
          "evidence": "$ whoami\nanalyst\n$ ls -l /srv/logs/report.txt\n-rw-r----- 1 root analysts 506 report.txt\nAnalyst groups: analysts",
          "question": "What rights does an analyst have on report.txt?",
          "decisions": [
            {
              "label": "Reading and writing",
              "feedback": "The rights of the owner of rw- belong to root. For the analyst, there is a three-group r---."
            },
            {
              "label": "Just reading.",
              "correct": true,
              "feedback": "The analyst is a member of the analyst group, so he has a reading (r--), but not a record and not a execution."
            },
            {
              "label": "No rights.",
              "feedback": "This includes file group membership, and the last three applies to the rest of the users."
            }
          ]
        },
        {
          "evidence": "$ grep ERROR /srv/logs/report.txt\n17:42 ERROR login denied\n18:04 ERROR request timeout",
          "question": "You're only tasked with finding mistakes.",
          "decisions": [
            {
              "label": "Give everyone the right to record for convenience",
              "feedback": "This extends access unnecessarily and allows outsiders to change the log."
            },
            {
              "label": "Change the owner of the magazine to yourself",
              "feedback": "You don't need to change ownership to view lines. It's dangerous to change rights without a task."
            },
            {
              "label": "Leave rights as is and record found events",
              "correct": true,
              "feedback": "For grep, reading is enough. The principle of minimum privilege preserves the protection of the original journal."
            }
          ]
        }
      ],
      "takeaway": "First, check the owner and the group, use only the rights required for the assignment."
    },
    "services": {
      "title": "Disassembly of sockets on the server",
      "mission": "The test server must accept HTTPS and provide a local admin interface.",
      "stages": [
        {
          "evidence": "$ ss -ltn\nLISTEN 0.0.0.0:443\nLISTEN 127.0.0.1:8080\nLISTEN 0.0.0.0:22",
          "question": "Which socket only listens to the localhost interface?",
          "decisions": [
            {
              "label": "0.0.0.0:443",
              "feedback": "0.0.0.0 corresponds to all local IPv4 addresses, not just loopback."
            },
            {
              "label": "127.0.0.1:8080",
              "correct": true,
              "feedback": "This IPv4 address refers to a loopback. The socket receives connections via a local interface."
            },
            {
              "label": "0.0.0.0:22",
              "feedback": "22 is commonly used by SSH. Here the socket is tied to all local IPv4 addresses."
            }
          ]
        },
        {
          "evidence": "Browser: https://portal.test\nPort of destination: 443\nTLS data not yet available",
          "question": "Is it possible to conclude from one port that a real TLS session has been successfully protected?",
          "decisions": [
            {
              "label": "Any traffic on 443 is automatically encrypted.",
              "feedback": "The port can be set in the application configuration. The number itself does not encrypt traffic."
            },
            {
              "label": "No, you need to check the TLS approval and certificate",
              "correct": true,
              "feedback": "443 is a standard HTTPS port, but proof of protection requires protocol verification and server authentication."
            },
            {
              "label": "Yes, because SSH also uses TCP.",
              "feedback": "The TCP transport protocol itself does not provide encryption; services may use different security mechanisms."
            }
          ]
        }
      ],
      "takeaway": "The address and the port explain routing to the socket, and the actual connection protocol confirms the protection."
    },
    "indicators": {
      "title": "Separate traces of behavior",
      "mission": "The response team got two sightings. Classify them to select the detection method.",
      "stages": [
        {
          "evidence": "Sample: suspicious file\nFingerprint: HASH-A17 (conditional)\nSample analysis confirmed.",
          "question": "What is the fingerprint of a confirmed malicious file?",
          "decisions": [
            {
              "label": "IOA: Action characteristic of an attack",
              "feedback": "The fingerprint itself identifies the specific pattern. It doesn't describe the actions that are being performed."
            },
            {
              "label": "IOC: Indicator of compromise",
              "correct": true,
              "feedback": "The fingerprint of a particular known pattern can be searched for in other events as an indicator of compromise."
            },
            {
              "label": "Backup measure",
              "feedback": "A hash helps identify the content, but does not create a backup."
            }
          ]
        },
        {
          "evidence": "12:05 Unusual start of the process\n12:06 Attempt to disable protection\n12:07 Mass recording of files",
          "question": "What type of indicator describes the sequence of these actions?",
          "decisions": [
            {
              "label": "IOA: Attack indicator",
              "correct": true,
              "feedback": "The sequence of behavior can indicate an attack and helps detect it even when the file fingerprint has changed."
            },
            {
              "label": "Only the IOC for a specific hash",
              "feedback": "The hash of the sample is missing. The sequence that we're seeing describes the behavior."
            },
            {
              "label": "Proof of the identity of the attacker",
              "feedback": "The sequence of actions does not prove a person’s identity or belonging to a group."
            }
          ]
        }
      ],
      "takeaway": "The IOC often points to a specific trail. the IOA helps to recognize suspicious activity and requires context."
    },
    "risk": {
      "title": "Exam protection plan",
      "mission": "The university chooses ways to reduce the risk of service downtime, and choose a strategy for each constraint.",
      "stages": [
        {
          "evidence": "Asset: Examination portal\nThreat: Disk failure\nVulnerability: There is no current copy\nThe portal is needed daily",
          "question": "Which option reduces the consequences without abandoning the service?",
          "decisions": [
            {
              "label": "Close the portal forever.",
              "feedback": "This is avoidance of specific risky activity, but examination service is needed."
            },
            {
              "label": "Set up copying and check for recovery",
              "correct": true,
              "feedback": "A proven backup helps reduce the consequences of failure. Recovery is worth rehearsing in advance."
            },
            {
              "label": "Just write down the risk and change nothing.",
              "feedback": "It's risk-taking. It doesn't, by itself, reduce recovery time."
            }
          ]
        },
        {
          "evidence": "Residual risk retained\nThe service remains in need\nThe insurer covers the agreed part of the financial damage",
          "question": "What is the name of the insurance policy?",
          "decisions": [
            {
              "label": "Transfer of risk (Risk transfer)",
              "correct": true,
              "feedback": "The contract transfers some of the financial consequences to the insurer, and the residual risk and duty to protect the service remain."
            },
            {
              "label": "Risk avoidance (Risk avoidance)",
              "feedback": "The service continues to work, so risky activity is not excluded."
            },
            {
              "label": "Complete elimination of risk",
              "feedback": "Insurance does not eliminate the possibility of failure or downtime."
            }
          ]
        }
      ],
      "takeaway": "Estimate risk by asset. Select a strategy based on the need for service and residual consequences."
    },
    "ransom": {
      "title": "Stop the spread of the ransomware",
      "mission": "Simulation of an incident on the local network, we need to limit the damage and prepare a recovery.",
      "stages": [
        {
          "evidence": "10:02 Unusual massive overwriting of files\n10:04 On screen, ransom demand\n10:05 A.M. Neighboring workstations still available",
          "question": "What action will reduce the possibility of further distribution?",
          "decisions": [
            {
              "label": "Connect to the node a backup network storage",
              "feedback": "Suspicious node may be affecting the connected vault, keep it isolated."
            },
            {
              "label": "Isolate a suspicious node according to a response plan",
              "correct": true,
              "feedback": "Isolation reduces the network connectivity of the infected node, record the actions and keep the available evidence in accordance with the rules of the command."
            },
            {
              "label": "Continue to work and disable journaling",
              "feedback": "This leaves the risk of spreading and impairs surveillance."
            }
          ]
        },
        {
          "evidence": "Infected segment isolated\nIsolated backup is available\nLast Recovery Check: Yesterday",
          "question": "How is it safer to prepare a return service?",
          "decisions": [
            {
              "label": "Restore in a proven clean environment after the cause has been eliminated",
              "correct": true,
              "feedback": "Verified copies and environmental cleanliness control help restore data without carrying the remaining threats."
            },
            {
              "label": "Immediately restore files to the infected node",
              "feedback": "Continued malicious activity may damage the data again."
            },
            {
              "label": "Connect all segments of the network immediately",
              "feedback": "Prior to confirmation of reinstatement, this could spread the threat again."
            }
          ]
        }
      ],
      "takeaway": "Isolation limits the scale of the incident, and isolated and verified backups help to recover."
    },
    "social": {
      "title": "Suspicious letter in school mail",
      "mission": "Before the exam, an urgent letter came in, study its signs and choose the method of testing.",
      "stages": [
        {
          "evidence": "From: \"Study Office\" <notice@portal-support.example>\nTopic: Confirm your account immediately\nThe link leads to portal-check.example\nRequirement: Enter a password within 5 minutes",
          "question": "What is the most suspicious?",
          "decisions": [
            {
              "label": "Urgentness, third-party domain and password request",
              "correct": true,
              "feedback": "An attacker can use time pressure and a fake address, and the combination of these signs requires independent verification."
            },
            {
              "label": "Any fact of receiving a letter from the training office",
              "feedback": "Regular mailings are allowed. You need to check the sender, the destination address and the content of the request."
            },
            {
              "label": "Only the decorative design of the letter",
              "feedback": "Appearance is easy to copy. Content and source are more important than design."
            }
          ]
        },
        {
          "evidence": "The official bookmark of the portal is in the browser\nChecked contact of the dean known\nThe link in the letter isn't open yet.",
          "question": "How do you check if action is really required?",
          "decisions": [
            {
              "label": "Follow the link and check the password",
              "feedback": "So you can transfer your credentials to a third-party site. You have independent sources."
            },
            {
              "label": "Respond to the sender and name the confirmation code",
              "feedback": "The response to the sender does not confirm the identity of the sender, and the code can also give access to the account."
            },
            {
              "label": "Open the portal at a known address and clarify the request from the dean's office",
              "correct": true,
              "feedback": "An independent channel allows you to verify a request without disclosing a password or code through a suspicious email."
            }
          ]
        }
      ],
      "takeaway": "Check non-standard requests through a known contact or official service address."
    },
    "dos": {
      "title": "Portal under load",
      "mission": "During registration, the server began to respond slowly, so you need to separate the observed features from the hypothesis.",
      "stages": [
        {
          "evidence": "Network traffic: growth of 30 times\nIncoming requests: many sources\nPortal: Most requests end in timeout",
          "question": "What hypothesis is consistent with the observed picture?",
          "decisions": [
            {
              "label": "Confirmed change of database records",
              "feedback": "Time-outs and increased workloads indicate an accessibility problem, and there is no change in records yet."
            },
            {
              "label": "Possible Distributed Attack on Availability (DDoS)",
              "correct": true,
              "feedback": "Multiple source streams and timeouts are DDoS compatible. Legitimate surges and infrastructure failures should be ruled out."
            },
            {
              "label": "Proven password theft",
              "feedback": "There's no data on password access, so what we need to do is look at traffic patterns and loads."
            }
          ]
        },
        {
          "evidence": "Normal load: 100 requests/s\nCurrent: 3,000 requests/s\nOperational plan: Traffic comparison and agreed limitation",
          "question": "What will help to test the hypothesis and assess the effect of protection?",
          "decisions": [
            {
              "label": "Compare metrics with base load and share of successful queries",
              "correct": true,
              "feedback": "Comparing to the usual level and measuring successful user visits helps to understand the cause and evaluate recovery."
            },
            {
              "label": "Only count the number of IP without checking the result.",
              "feedback": "There are a lot of sources at legitimate peaks, you need context and accessibility metrics."
            },
            {
              "label": "Remove the application to stop requests",
              "feedback": "This will stop the service that needs to be protected. Use a coordinated response plan."
            }
          ]
        }
      ],
      "takeaway": "Availability is measured by the result for the user, and the network surge needs to be compared to normal load and other sources."
    },
    "tcp": {
      "title": "Missing ACK",
      "mission": "Disassemble the recording of the training TCP session and explain the status of the connection queue.",
      "stages": [
        {
          "evidence": "10:05:01 Client → SYN Server\n10:05:01 Server → SYN-ACK Client\n10:05:03 Server → SYN-ACK Client",
          "question": "What message is needed for a normal handshake?",
          "decisions": [
            {
              "label": "FIN from client",
              "feedback": "FIN refers to the completion of a shipment in an already established connection."
            },
            {
              "label": "ACK from client",
              "correct": true,
              "feedback": "After SYN and SYN-ACK, the client must send the ACK. In the recording shown, the server continues to wait for confirmation."
            },
            {
              "label": "RST from the server",
              "feedback": "RST will reset the connection. It's not a regular handshake termination."
            }
          ]
        },
        {
          "evidence": "Unfinished connections: 480\nLine limit: 512\nUsers: Cannot connect for a long time",
          "question": "What should be explored first?",
          "decisions": [
            {
              "label": "Encryption of user files",
              "feedback": "There's no data on file changes. The problem we're seeing is the TCP connection."
            },
            {
              "label": "Errors in user passwords",
              "feedback": "The handshake takes place before the application level password is checked, and the problem is already visible at the transport layer."
            },
            {
              "label": "The cause of a large number of missing ACKs, including a SYN flood or network failure",
              "correct": true,
              "feedback": "Incomplete connections consume queue resources, and the same pattern can occur due to an attack or a failure, so it's important to check the cause."
            }
          ]
        }
      ],
      "takeaway": "SYN → SYN-ACK → ACK. From the missing confirmation, you can determine the stage of the problem, and additional data is needed for attribution."
    }
  },
  "exam": [
    "The server is waiting for the last ACK. Many unfinished connections may run out of queue space.",
    "The virus enters the host. The worm spreads on its own.",
    "Mistakes are weak spots. Students' records are an asset here, and leaks can be the damage.",
    "Segments limit distribution. An isolated, verified copy allows data to be returned.",
    "The main feature of the Trojan is a fraud about the purpose of the program.",
    "The source of specific risk was removed, completely refusing the service.",
    "The intermediary is inside the exchange and can change the message before delivery.",
    "Weak training and dependence on ready-made tools are important here.",
    "The client starts the exchange, the server responds and confirms, then the client confirms the server's response.",
    "The worm has its own propagation mechanism.",
    "The insurer takes some of the financial consequences. The threat itself remains.",
    "The attack surface includes available interfaces, services, and other entry points.",
    "Denial of service is aimed at accessibility, one of the CIA's three objectives.",
    "A hash can be compared to a fingerprint of a particular file. You can't test motive that way.",
    "The letter D at the beginning of DDoS stands for distributed. The key feature is multiple sources.",
    "The ransomware blocks access to the system or data and demands a ransom.",
    "The owner allowed the inspection, the specialist observes the boundaries and reports problems.",
    "IOA describes behavior. A hash or address from a compromise report can serve as an IOC.",
    "Threats are things that can cause harm. Weaknesses are called vulnerabilities.",
    "For cybercriminals, monetary gain is typical; political purpose is more typical of hacktivists."
  ]
}

export function localizeTopic(topic: Topic): Topic {
  return {...topic, ...content.topics[topic.id]}
}

export function localizeIncident(id: string, incident: Incident): Incident {
  return content.incidents[id] ?? incident
}

const examExplanations = new Map(exam.map((item, index) => [item[6], content.exam[index]]))

export function localizeExamExplanation(explanation: string) {
  return examExplanations.get(explanation) ?? explanation
}
