import { Question, QuestionSetId, QuestionSetMeta, SectionId, SectionMeta } from './types';

export const TEST_DURATION_SECONDS = 45 * 60; // 45 minutes
export const COMBINED_DURATION_SECONDS = 70 * 60; // 70 minutes for 59 questions / 82 marks
export const TOTAL_MARKS = 54;

export const SQL_TABLES_NOTE =
  "Tables for the SQL section: logins(id, username, ip, status, login_time) where status is 'success' or 'failed', and users(username, department).";

export const SECTIONS: SectionMeta[] = [
  {
    id: 'A',
    name: 'Security fundamentals',
    shortName: 'Security fundamentals',
    questionCount: 12,
    totalMarks: 12,
    selfMarked: false,
    description:
      'SOC triage, Windows events, logon types, MITRE ATT&CK, email authentication, credential attacks, and detection.',
  },
  {
    id: 'B',
    name: 'Networking, OS and web basics',
    shortName: 'Networking/OS/web basics',
    questionCount: 8,
    totalMarks: 8,
    selfMarked: false,
    description:
      'Ports, DNS, OSI layers, TCP, subnetting, OT security, industrial protocols, and Linux log pipelines.',
  },
  {
    id: 'C',
    name: 'Scenarios',
    shortName: 'Scenarios',
    questionCount: 4,
    totalMarks: 8,
    selfMarked: false,
    description:
      'Triage and incident response decisions for phishing, ransomware, brute force, intrusion sequences, and prioritisation.',
  },
  {
    id: 'D',
    name: 'SQL',
    shortName: 'SQL',
    questionCount: 3,
    totalMarks: 6,
    selfMarked: true,
    description:
      'Write analytical queries over login telemetry using GROUP BY, HAVING, and DISTINCT.',
  },
  {
    id: 'E',
    name: 'Python and DSA',
    shortName: 'Python/DSA',
    questionCount: 4,
    totalMarks: 8,
    selfMarked: true,
    description:
      'Log parsing, valid brackets, two sum, and first unique character. 2 for correct and sensible edge cases, 1 for the right idea with small bugs, 0 otherwise.',
  },
  {
    id: 'F',
    name: 'Behavioural',
    shortName: 'Behavioural',
    questionCount: 4,
    totalMarks: 12,
    selfMarked: true,
    description:
      '1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.',
  },
];

export const SECTION_ORDER: SectionId[] = ['A', 'B', 'C', 'D', 'E', 'F'];

export const SECTION_MAP: Record<SectionId, SectionMeta> = SECTIONS.reduce(
  (acc, section) => {
    acc[section.id] = section;
    return acc;
  },
  {} as Record<SectionId, SectionMeta>
);

export const QUESTION_SETS: QuestionSetMeta[] = [
  {
    id: 'harder',
    label: 'Harder set (Part 3)',
    shortLabel: 'Harder (Part 3)',
    description:
      'Updated reasoning-based Sections A, B and C (logon types, Kerberos, email authentication, OT security) plus Sections D–F.',
    durationSeconds: TEST_DURATION_SECONDS,
    totalQuestions: 35,
    totalMarks: 54,
  },
  {
    id: 'core',
    label: 'Core set (Part 2)',
    shortLabel: 'Core (Part 2)',
    description:
      'Original fundamentals Sections A, B and C plus Sections D–F.',
    durationSeconds: TEST_DURATION_SECONDS,
    totalQuestions: 35,
    totalMarks: 54,
  },
  {
    id: 'combined',
    label: 'Full question bank',
    shortLabel: 'Combined bank',
    description:
      'Both Core and Harder questions in Sections A, B and C plus Sections D–F.',
    durationSeconds: COMBINED_DURATION_SECONDS,
    totalQuestions: 59,
    totalMarks: 82,
  },
];

export const QUESTION_SET_MAP: Record<QuestionSetId, QuestionSetMeta> =
  QUESTION_SETS.reduce(
    (acc, set) => {
      acc[set.id] = set;
      return acc;
    },
    {} as Record<QuestionSetId, QuestionSetMeta>
  );

// Part 2: Core questions for Sections A, B, and C
export const CORE_ABC_QUESTIONS: Question[] = [
  // Section A: Security fundamentals (12 questions, 1 mark each)
  {
    id: 'A1',
    displayId: 'A1',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'SIEM',
    marks: 1,
    prompt: 'What best describes a SIEM?',
    options: [
      'A tool that blocks malicious traffic inline',
      'A platform that collects and correlates logs from many sources and raises alerts',
      'An agent that encrypts files on endpoints',
      'A scanner that finds open ports',
    ],
    answerIndex: 1,
    explanation:
      'A SIEM centralises logs, correlates events, raises alerts and keeps history for investigation.',
  },
  {
    id: 'A2',
    displayId: 'A2',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'CIA triad',
    marks: 1,
    prompt: 'What does the CIA triad stand for?',
    options: [
      'Control, Integrity, Authentication',
      'Confidentiality, Integrity, Availability',
      'Confidentiality, Identity, Authorisation',
      'Compliance, Integrity, Auditing',
    ],
    answerIndex: 1,
    explanation:
      'The three core goals are keeping data secret, unaltered and accessible.',
  },
  {
    id: 'A3',
    displayId: 'A3',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'IDS vs IPS',
    marks: 1,
    prompt: 'Which statement is correct?',
    options: [
      'An IDS blocks traffic inline, an IPS only alerts',
      'An IDS detects and alerts, an IPS sits inline and can block',
      'Both only generate alerts',
      'Both only run on endpoints',
    ],
    answerIndex: 1,
    explanation:
      'Detection systems alert; prevention systems sit in the traffic path and can stop it.',
  },
  {
    id: 'A4',
    displayId: 'A4',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Windows events',
    marks: 1,
    prompt: 'Windows Event ID 4625 records:',
    options: [
      'A successful logon',
      'A failed logon',
      'A new process creation',
      'A user account creation',
    ],
    answerIndex: 1,
    explanation:
      '4624 is a successful logon, 4688 a new process, 4720 a created account.',
  },
  {
    id: 'A5',
    displayId: 'A5',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Windows events',
    marks: 1,
    prompt: 'Which event suggests someone cleared the Security log, a classic red flag?',
    options: ['4624', '4672', '1102', '4688'],
    answerIndex: 2,
    explanation:
      'Attackers clear logs to hide their tracks, so 1102 deserves attention.',
  },
  {
    id: 'A6',
    displayId: 'A6',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'IOC vs TTP',
    marks: 1,
    prompt: 'An IOC (indicator of compromise) is:',
    options: [
      'A description of attacker behaviour mapped to MITRE ATT&CK',
      'Evidence such as a malicious IP, domain or file hash',
      'A type of firewall rule',
      'A vulnerability scan report',
    ],
    answerIndex: 1,
    explanation:
      'Behaviour descriptions are TTPs. IOCs are easy for attackers to change.',
  },
  {
    id: 'A7',
    displayId: 'A7',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Attacks',
    marks: 1,
    prompt:
      'An email pretends to be from a bank and asks the user to log in through a link. This attack is:',
    options: ['Tailgating', 'Phishing', 'Shoulder surfing', 'Baiting'],
    answerIndex: 1,
    explanation:
      'Deceptive messages that trick users into giving credentials or running files are phishing.',
  },
  {
    id: 'A8',
    displayId: 'A8',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Alert quality',
    marks: 1,
    prompt: 'In a SOC, a false negative is:',
    options: [
      'An alert on harmless activity',
      'A real attack that raised no alert',
      'A correct alert on a real attack',
      'Correctly ignoring harmless activity',
    ],
    answerIndex: 1,
    explanation:
      'It is the dangerous one, because nobody is looking at the attack.',
  },
  {
    id: 'A9',
    displayId: 'A9',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Authentication',
    marks: 1,
    prompt: 'Which is an example of multi-factor authentication?',
    options: [
      'Password plus a security question',
      'Password plus a one-time code from an authenticator app',
      'Two different passwords',
      'A very long passphrase',
    ],
    answerIndex: 1,
    explanation:
      'MFA needs two different factor types. A password and a security question are both something you know.',
  },
  {
    id: 'A10',
    displayId: 'A10',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Tools',
    marks: 1,
    prompt: 'Which tool automates response actions using playbooks?',
    options: ['SOAR', 'IDS', 'VPN', 'Proxy'],
    answerIndex: 0,
    explanation:
      'SOAR orchestrates tools and automates repeatable response steps.',
  },
  {
    id: 'A11',
    displayId: 'A11',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Containment',
    marks: 1,
    prompt:
      'A laptop is probably infected. What is the best immediate step that also preserves evidence?',
    options: [
      'Reimage it straight away',
      'Isolate it from the network using EDR and leave it powered on',
      'Delete the user’s account',
      'Wait until the user logs a ticket',
    ],
    answerIndex: 1,
    explanation:
      'Isolation stops spread, and keeping it on preserves memory and running processes for investigation.',
  },
  {
    id: 'A12',
    displayId: 'A12',
    difficulty: 'core',
    section: 'A',
    type: 'mcq',
    topic: 'Principles',
    marks: 1,
    prompt: 'The principle of least privilege means:',
    options: [
      'Everyone gets admin rights to avoid delays',
      'Users get only the access needed for their job',
      'Passwords must be changed monthly',
      'Only managers may access logs',
    ],
    answerIndex: 1,
    explanation:
      'Less access means less damage if an account is compromised.',
  },

  // Section B: Networking, OS and web basics (8 questions, 1 mark each)
  {
    id: 'B1',
    displayId: 'B1',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'Ports',
    marks: 1,
    prompt: 'Which port does HTTPS use by default?',
    options: ['22', '80', '443', '25'],
    answerIndex: 2,
    explanation: '22 is SSH, 80 is HTTP, 25 is SMTP.',
  },
  {
    id: 'B2',
    displayId: 'B2',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'DNS',
    marks: 1,
    prompt: 'Which protocol translates domain names into IP addresses?',
    options: ['DHCP', 'DNS', 'ARP', 'SNMP'],
    answerIndex: 1,
    explanation: 'DNS maps names to IP addresses.',
  },
  {
    id: 'B3',
    displayId: 'B3',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'OSI',
    marks: 1,
    prompt: 'Which OSI layer does a router mainly operate at?',
    options: [
      'Layer 2 Data Link',
      'Layer 3 Network',
      'Layer 4 Transport',
      'Layer 7 Application',
    ],
    answerIndex: 1,
    explanation:
      'Routers forward packets using IP addresses, which is Layer 3.',
  },
  {
    id: 'B4',
    displayId: 'B4',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'TCP',
    marks: 1,
    prompt: 'What is the order of the TCP three-way handshake?',
    options: [
      'SYN, ACK, SYN-ACK',
      'SYN, SYN-ACK, ACK',
      'ACK, SYN, SYN-ACK',
      'SYN-ACK, SYN, ACK',
    ],
    answerIndex: 1,
    explanation:
      'The client sends SYN, the server replies SYN-ACK, the client sends ACK.',
  },
  {
    id: 'B5',
    displayId: 'B5',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'Attacks',
    marks: 1,
    prompt:
      'A server receives thousands of SYN packets and the handshakes are never completed. This most resembles:',
    options: [
      'SQL injection',
      'A SYN flood denial-of-service attack',
      'Phishing',
      'Cross-site scripting',
    ],
    answerIndex: 1,
    explanation:
      'Half-open connections exhaust the server’s connection table.',
  },
  {
    id: 'B6',
    displayId: 'B6',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'Linux',
    marks: 1,
    prompt: 'Which command shows new lines of a log as they are written?',
    options: [
      'cat auth.log',
      'head -n 5 auth.log',
      'tail -f auth.log',
      'ls auth.log',
    ],
    answerIndex: 2,
    explanation: 'tail -f follows the end of the file live.',
  },
  {
    id: 'B7',
    displayId: 'B7',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'Linux',
    marks: 1,
    prompt:
      'Which command finds lines containing Failed password in /var/log/auth.log?',
    options: [
      "grep 'Failed password' /var/log/auth.log",
      "find 'Failed password' /var/log/auth.log",
      "ls 'Failed password' /var/log/auth.log",
      "cd 'Failed password' /var/log/auth.log",
    ],
    answerIndex: 0,
    explanation:
      'grep searches text inside files; find searches for file names.',
  },
  {
    id: 'B8',
    displayId: 'B8',
    difficulty: 'core',
    section: 'B',
    type: 'mcq',
    topic: 'Web security',
    marks: 1,
    prompt: 'What is the best primary defence against SQL injection?',
    options: [
      'Longer passwords',
      'Parameterised queries (prepared statements)',
      'Antivirus on the server',
      'Hiding the login page',
    ],
    answerIndex: 1,
    explanation:
      'Parameterised queries keep user input separate from SQL code.',
  },

  // Section C: Scenarios (4 questions, 2 marks each)
  {
    id: 'C1',
    displayId: 'C1',
    difficulty: 'core',
    section: 'C',
    type: 'scenario',
    topic: 'Phishing response',
    marks: 2,
    scenario:
      'Three users report an email that appears to come from the CEO and urgently asks them to open an attachment. Two of them already opened it.',
    prompt: 'What is the best response?',
    options: [
      'Wait for the CEO to confirm before doing anything',
      'Check the sender and headers, review the two users’ endpoint activity and isolate the machines if anything is suspicious, and search for and block the email organisation-wide',
      'Delete the email from the three mailboxes and close the ticket',
      'Reset the CEO’s password and take no other action',
    ],
    answerIndex: 1,
    explanation:
      'Investigate and contain without assuming either way. Check SPF and DKIM, document, and escalate to L2. Release the machines if it proves harmless.',
  },
  {
    id: 'C2',
    displayId: 'C2',
    difficulty: 'core',
    section: 'C',
    type: 'scenario',
    topic: 'Impossible travel',
    marks: 2,
    scenario:
      'Your SIEM alerts that one account logged in from India and, ten minutes later, from Germany.',
    prompt: 'What do you do first?',
    options: [
      'Disable the account without checking anything',
      'Check whether the logins succeeded, whether MFA and a VPN were involved, and what the account did afterwards, then reset the password and kill sessions if it looks suspicious',
      'Close it, since the user may be travelling',
      'Email the user’s manager',
    ],
    answerIndex: 1,
    explanation:
      'Ten minutes apart is physically impossible, so the user’s history helps but does not clear it. Verify before acting.',
  },
  {
    id: 'C3',
    displayId: 'C3',
    difficulty: 'core',
    section: 'C',
    type: 'scenario',
    topic: 'Brute force',
    marks: 2,
    scenario:
      'One external IP has hundreds of failed logons (Event 4625) across many accounts, followed by a single success (4624) on one account.',
    prompt: 'What is the likely situation and best next step?',
    options: [
      'Users forgot their passwords, no action',
      'Password spraying or brute force with a probable compromise: treat the successful account as compromised, reset credentials, kill sessions, review its activity, block the IP and escalate',
      'Only block the IP and close the ticket',
      'Wait to see if more failures occur',
    ],
    answerIndex: 1,
    explanation:
      'A success after a burst of failures is the key signal. Assume the account is compromised until proven otherwise.',
  },
  {
    id: 'C4',
    displayId: 'C4',
    difficulty: 'core',
    section: 'C',
    type: 'scenario',
    topic: 'Alert tuning',
    marks: 2,
    scenario:
      'Your SIEM raises about 300 alerts a shift, most from one rule that fires when a vulnerability scanner runs its scheduled scan.',
    prompt: 'What is the best action?',
    options: [
      'Disable the rule permanently',
      'Confirm the source is the approved scanner, then tune or whitelist it with approval, document the change, and keep alerting on unusual scanner behaviour',
      'Ignore every alert from that rule',
      'Escalate all 300 alerts to L2',
    ],
    answerIndex: 1,
    explanation:
      'Reduce noise safely: verify, get approval, document, and keep coverage for abnormal behaviour.',
  },
];

// Part 3: Harder replacement questions for Sections A, B, and C
export const HARDER_ABC_QUESTIONS: Question[] = [
  // Section A: Security fundamentals, harder (12 questions, 1 mark each)
  {
    id: 'AH1',
    displayId: 'A1',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Windows logon types',
    marks: 1,
    prompt: 'Windows Event 4624 shows Logon Type 10. What does this indicate?',
    options: [
      'A service starting under its service account',
      'An interactive logon at the machine’s keyboard',
      'A remote interactive logon, such as RDP',
      'A network logon to a file share',
    ],
    answerIndex: 2,
    explanation:
      'Type 10 is RemoteInteractive (RDP). Type 2 is local interactive, type 3 is network and type 5 is a service.',
  },
  {
    id: 'AH2',
    displayId: 'A2',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Persistence events',
    marks: 1,
    prompt:
      'Which event records that a new service was installed on a system, a common persistence or remote-execution trick?',
    options: ['4648', '4720', '4698', '7045'],
    answerIndex: 3,
    explanation:
      '7045 is a service installed. 4698 is a scheduled task created, 4720 an account created, and 4648 a logon using explicit credentials.',
  },
  {
    id: 'AH3',
    displayId: 'A3',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'MITRE ATT&CK',
    marks: 1,
    prompt:
      'In MITRE ATT&CK, which tactic describes an attacker moving from one compromised host to others in the network?',
    options: [
      'Persistence',
      'Lateral movement',
      'Exfiltration',
      'Initial access',
    ],
    answerIndex: 1,
    explanation:
      'Lateral movement is spreading through the environment, for example with RDP, SMB or stolen credentials.',
  },
  {
    id: 'AH4',
    displayId: 'A4',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Email authentication',
    marks: 1,
    prompt:
      'Which control checks that the visible From domain aligns with the domain validated by SPF or DKIM, and tells receivers what to do on failure?',
    options: ['DMARC', 'DKIM', 'S/MIME', 'STARTTLS'],
    answerIndex: 0,
    explanation:
      'SPF checks the sending server and DKIM signs the message. DMARC adds alignment with the From domain plus a policy of none, quarantine or reject.',
  },
  {
    id: 'AH5',
    displayId: 'A5',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Alert analysis',
    marks: 1,
    prompt:
      'An EDR alert shows winword.exe starting powershell.exe with a long encoded command. What is the most likely explanation?',
    options: [
      'A scheduled Windows update',
      'A routine spell-check add-in',
      'A malicious macro or document launching a payload',
      'A backup agent running a script',
    ],
    answerIndex: 2,
    explanation:
      'Office applications rarely spawn PowerShell. This parent-child pattern is a classic phishing indicator.',
  },
  {
    id: 'AH6',
    displayId: 'A6',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Credential attacks',
    marks: 1,
    prompt: 'Kerberoasting targets:',
    options: [
      'Browser cookies stored on laptops',
      'Service account tickets that can be cracked offline to recover passwords',
      'Wi-Fi handshakes',
      'Domain controller disks',
    ],
    answerIndex: 1,
    explanation:
      'Any domain user can request service tickets for accounts with an SPN and crack them offline, so weak service account passwords are the risk.',
  },
  {
    id: 'AH7',
    displayId: 'A7',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Password storage',
    marks: 1,
    prompt: 'Why are salted password hashes preferred over unsalted ones?',
    options: [
      'Identical passwords no longer produce identical hashes, which defeats rainbow tables',
      'They let the system decrypt the password for a reset',
      'They make logins faster on slow servers',
      'They shorten the stored hash so it uses less space',
    ],
    answerIndex: 0,
    explanation:
      'A unique salt per password means precomputed tables are useless and one cracked hash does not reveal other users with the same password.',
  },
  {
    id: 'AH8',
    displayId: 'A8',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Pass-the-hash',
    marks: 1,
    prompt: 'Pass-the-hash lets an attacker:',
    options: [
      'Decrypt TLS traffic',
      'Crack a ZIP file offline',
      'Bypass a firewall rule',
      'Authenticate using a captured NTLM hash without knowing the plaintext password',
    ],
    answerIndex: 3,
    explanation:
      'The hash itself is enough to authenticate over NTLM, so stealing it is as good as stealing the password.',
  },
  {
    id: 'AH9',
    displayId: 'A9',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Incident response',
    marks: 1,
    prompt:
      'In the NIST incident response lifecycle, which phase directly follows Detection and Analysis?',
    options: [
      'Preparation',
      'Post-incident activity',
      'Containment, eradication and recovery',
      'Public disclosure',
    ],
    answerIndex: 2,
    explanation:
      'The NIST order is Preparation, Detection and Analysis, Containment/Eradication/Recovery, then Post-incident activity.',
  },
  {
    id: 'AH10',
    displayId: 'A10',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Web attacks',
    marks: 1,
    prompt:
      'A site prints visitors’ comments without sanitising them, and one comment runs JavaScript in other visitors’ browsers. This is:',
    options: ['CSRF', 'Stored XSS', 'SQL injection', 'Path traversal'],
    answerIndex: 1,
    explanation:
      'Malicious script saved on the server and served to other users is stored cross-site scripting.',
  },
  {
    id: 'AH11',
    displayId: 'A11',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Detection',
    marks: 1,
    prompt: 'Which approach best detects beaconing malware?',
    options: [
      'Alert on every HTTPS connection',
      'Alert on a single failed login',
      'Alert on high DNS volume alone',
      'Look for connections from one host to the same external destination at regular intervals',
    ],
    answerIndex: 3,
    explanation:
      'Beacons call home on a timer, so regular intervals and similar payload sizes are the signal. High DNS volume alone is more typical of tunnelling or normal browsing.',
  },
  {
    id: 'AH12',
    displayId: 'A12',
    difficulty: 'harder',
    section: 'A',
    type: 'mcq',
    topic: 'Pyramid of Pain',
    marks: 1,
    prompt:
      'In the Pyramid of Pain, which indicator is hardest for an attacker to change?',
    options: [
      'TTPs (tools and behaviours)',
      'File hashes',
      'IP addresses',
      'Domain names',
    ],
    answerIndex: 0,
    explanation:
      'Hashes, IPs and domains are cheap to swap. Changing how they operate costs attackers the most.',
  },

  // Section B: Networking, OS and OT basics, harder (8 questions, 1 mark each)
  {
    id: 'BH1',
    displayId: 'B1',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'Ports',
    marks: 1,
    prompt:
      'Which port is used by SMB, a protocol heavily abused to spread ransomware?',
    options: ['53', '445', '3389', '389'],
    answerIndex: 1,
    explanation: '445 is SMB. 53 is DNS, 3389 is RDP and 389 is LDAP.',
  },
  {
    id: 'BH2',
    displayId: 'B2',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'Subnetting',
    marks: 1,
    prompt: 'How many usable host addresses does a /24 network have?',
    options: ['256', '255', '253', '254'],
    answerIndex: 3,
    explanation: '256 addresses minus the network address and the broadcast address.',
  },
  {
    id: 'BH3',
    displayId: 'B3',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'DNS abuse',
    marks: 1,
    prompt:
      'A host sends thousands of DNS queries with long, random-looking subdomains of a single domain. What is the most likely explanation?',
    options: [
      'DNS tunnelling or data exfiltration',
      'Normal web browsing',
      'An NTP time sync',
      'A DHCP lease renewal',
    ],
    answerIndex: 0,
    explanation:
      'Data encoded into subdomains is a known way to smuggle information out through DNS.',
  },
  {
    id: 'BH4',
    displayId: 'B4',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'LAN attacks',
    marks: 1,
    prompt: 'ARP spoofing lets an attacker on the same LAN:',
    options: [
      'Crack Wi-Fi passwords',
      'Escalate privileges in Active Directory',
      'Intercept traffic by linking their MAC address to another host’s IP',
      'Block DNS responses globally',
    ],
    answerIndex: 2,
    explanation:
      'Forged ARP replies make victims send traffic to the attacker, enabling man-in-the-middle attacks.',
  },
  {
    id: 'BH5',
    displayId: 'B5',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'OT security',
    marks: 1,
    prompt:
      'Why are aggressive vulnerability scans risky on industrial (OT) networks such as a production line?',
    options: [
      'Antivirus always blocks them',
      'Fragile devices like PLCs can crash or misbehave and stop production',
      'PLCs have no IP addresses',
      'Scanning is illegal inside factories',
    ],
    answerIndex: 1,
    explanation:
      'Many industrial devices handle unexpected traffic badly, and downtime on a production line is costly and can be unsafe. Scan OT gently and with agreement from the plant team.',
  },
  {
    id: 'BH6',
    displayId: 'B6',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'Segmentation',
    marks: 1,
    prompt:
      'Which design best stops an office malware outbreak from reaching production systems?',
    options: [
      'One flat network for everything',
      'A shared admin password for easier support',
      'Remote access allowed from any device',
      'Separate IT and OT networks with a firewall or DMZ between them',
    ],
    answerIndex: 3,
    explanation:
      'Segmentation limits how far an infection can spread. This is the idea behind the Purdue model for industrial networks.',
  },
  {
    id: 'BH7',
    displayId: 'B7',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'Industrial protocols',
    marks: 1,
    prompt:
      'Which port does Modbus TCP, a common industrial protocol, use by default?',
    options: ['502', '443', '22', '1433'],
    answerIndex: 0,
    explanation:
      'Modbus TCP uses 502 and has no built-in authentication, so it should never be exposed to the internet.',
  },
  {
    id: 'BH8',
    displayId: 'B8',
    difficulty: 'harder',
    section: 'B',
    type: 'mcq',
    topic: 'Linux pipelines',
    marks: 1,
    prompt:
      "In this pipeline, why is the first sort needed? grep 'Failed password' auth.log | grep -oE '[0-9]+[.][0-9]+[.][0-9]+[.][0-9]+' | sort | uniq -c | sort -nr | head -5",
    options: [
      'To remove blank lines',
      'To convert IP addresses into hostnames',
      'Because uniq -c only counts adjacent duplicate lines',
      'To colour the output',
    ],
    answerIndex: 2,
    explanation:
      'sort groups identical IPs together so uniq -c can count them. The pipeline lists the five IPs with the most failed password lines.',
  },

  // Section C: Scenarios, harder (4 questions, 2 marks each)
  {
    id: 'CH1',
    displayId: 'C1',
    difficulty: 'harder',
    section: 'C',
    type: 'scenario',
    topic: 'Malware triage',
    marks: 2,
    scenario:
      'A finance user’s laptop shows winword.exe starting powershell.exe with an encoded command, then an outbound connection to a rarely seen IP. The user opened an invoice attachment. EDR has not blocked anything.',
    prompt: 'What should you do first?',
    options: [
      'Ask the user to restart the laptop and see if it stops',
      'Run a full antivirus scan and wait for the result',
      'Block the IP and close the alert as handled',
      'Isolate the host in EDR, keep the evidence, and escalate as a likely compromise',
    ],
    answerIndex: 3,
    explanation:
      'A restart destroys volatile evidence, a scan can miss it, and blocking the IP alone leaves the host compromised. Isolate, preserve, escalate.',
  },
  {
    id: 'CH2',
    displayId: 'C2',
    difficulty: 'harder',
    section: 'C',
    type: 'scenario',
    topic: 'Ransomware',
    marks: 2,
    scenario:
      'Users report files on a shared drive being renamed with a strange extension, and a ransom note has appeared. The file server is still online and files are still changing.',
    prompt: 'What is the best immediate action?',
    options: [
      'Reboot the server to stop the encryption',
      'Restore from backup straight onto the same server',
      'Isolate the server from the network without wiping it, preserve evidence, and start the incident response plan',
      'Contact the attacker to buy time',
    ],
    answerIndex: 2,
    explanation:
      'Rebooting loses memory evidence, restoring onto a live infected network risks re-encryption, and contacting attackers is a management decision, not a first response step.',
  },
  {
    id: 'CH3',
    displayId: 'C3',
    difficulty: 'harder',
    section: 'C',
    type: 'scenario',
    topic: 'Intrusion sequence',
    marks: 2,
    scenario:
      'At 03:00 an account logs on over RDP (Logon Type 10) from an external IP. Minutes later a new service is installed (7045) and the local Security log is cleared (1102).',
    prompt: 'What does this suggest and what do you do?',
    options: [
      'A user working late, so monitor for another hour',
      'Probable intrusion with persistence and log tampering: isolate the host, disable the account, use the SIEM’s copy of the logs, and escalate',
      'A routine patch cycle, so close the ticket',
      'A weak password, so only reset it',
    ],
    answerIndex: 1,
    explanation:
      'External RDP, a new service and a cleared log form a classic sequence. The SIEM keeps a copy of the logs even after the local log is cleared, which is why log forwarding matters.',
  },
  {
    id: 'CH4',
    displayId: 'C4',
    difficulty: 'harder',
    section: 'C',
    type: 'scenario',
    topic: 'Prioritisation',
    marks: 2,
    scenario:
      'Three alerts are open. (1) A user reported a phishing email but did not click it. (2) EDR shows ransomware-like mass file renaming on a host. (3) Impossible travel on a non-privileged account, MFA passed.',
    prompt: 'Which order is best?',
    options: [
      'Alert 2 first (active damage), then alert 3 (possible account takeover), then alert 1',
      'Oldest first: alert 1, alert 3, then alert 2',
      'Alert 3 first, because account takeover enables everything else',
      'Treat all three equally and handle them in parallel',
    ],
    answerIndex: 0,
    explanation:
      'Prioritise by active impact and urgency. Mass file renaming is happening now. The unclicked phishing report can wait a little, then block and purge the email.',
  },
];

// Shared Sections D, E, and F (unchanged)
export const SHARED_DEF_QUESTIONS: Question[] = [
  // Section D: SQL (3 questions, 2 marks each, self-marked)
  {
    id: 'D1',
    displayId: 'D1',
    section: 'D',
    type: 'sql',
    topic: 'GROUP BY',
    marks: 2,
    prompt:
      'Write a query that shows how many failed logins each username has, highest first.',
    modelAnswer: `SELECT username, COUNT(*) AS failed_count
FROM logins
WHERE status = 'failed'
GROUP BY username
ORDER BY failed_count DESC;`,
    explanation:
      'WHERE filters rows before grouping. 1 mark for WHERE and GROUP BY, 1 mark for COUNT and the descending order.',
  },
  {
    id: 'D2',
    displayId: 'D2',
    section: 'D',
    type: 'sql',
    topic: 'HAVING',
    marks: 2,
    prompt: 'Show only the usernames with more than five failed logins.',
    modelAnswer: `SELECT username, COUNT(*) AS failed_count
FROM logins
WHERE status = 'failed'
GROUP BY username
HAVING COUNT(*) > 5;`,
    explanation:
      'HAVING filters groups after aggregation, WHERE filters rows before it. 1 mark for HAVING, 1 mark for the rest being correct.',
  },
  {
    id: 'D3',
    displayId: 'D3',
    section: 'D',
    type: 'sql',
    topic: 'DISTINCT, password spraying',
    marks: 2,
    prompt:
      'One IP trying many different usernames suggests password spraying. List the IPs with failed logins against more than three distinct usernames, with how many usernames each tried.',
    modelAnswer: `SELECT ip, COUNT(DISTINCT username) AS usernames_tried
FROM logins
WHERE status = 'failed'
GROUP BY ip
HAVING COUNT(DISTINCT username) > 3;`,
    explanation:
      'COUNT(DISTINCT ...) counts unique usernames, not rows. 1 mark for DISTINCT, 1 mark for GROUP BY ip with HAVING.',
  },

  // Section E: Python and DSA (4 questions, 2 marks each, self-marked)
  {
    id: 'E1',
    displayId: 'E1',
    section: 'E',
    type: 'python',
    topic: 'Log parsing, dictionary',
    marks: 2,
    prompt:
      'Given log lines like 2026-12-19 10:15:02 FAILED user=alice ip=10.0.0.5, write a function that returns a dictionary of failed-attempt counts per IP.',
    modelAnswer: `def failed_per_ip(lines):
    counts = {}
    for line in lines:
        if 'FAILED' in line:
            ip = line.split('ip=')[1].split()[0]
            counts[ip] = counts.get(ip, 0) + 1
    return counts`,
    explanation:
      'O(n) time. Strong answers mention skipping lines without an ip field.',
  },
  {
    id: 'E2',
    displayId: 'E2',
    section: 'E',
    type: 'python',
    topic: 'Stack',
    marks: 2,
    prompt:
      'Write a function that returns True if a string of brackets ()[]{} is valid, meaning every opener is closed in the correct order.',
    modelAnswer: `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    explanation:
      'A stack gives O(n) time. Assumes the string contains only bracket characters.',
  },
  {
    id: 'E3',
    displayId: 'E3',
    section: 'E',
    type: 'python',
    topic: 'Hash map',
    marks: 2,
    prompt:
      'Given a list of numbers and a target, return the indices of the two numbers that add up to the target.',
    modelAnswer: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []`,
    explanation:
      'One pass with a hash map is O(n), versus O(n squared) for two nested loops.',
  },
  {
    id: 'E4',
    displayId: 'E4',
    section: 'E',
    type: 'python',
    topic: 'Strings, counting',
    marks: 2,
    prompt:
      'Return the first non-repeating character in a string, or None if there is none.',
    modelAnswer: `from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for ch in s:
        if counts[ch] == 1:
            return ch
    return None`,
    explanation:
      'Count first, then scan in the original order. O(n) time.',
  },

  // Section F: Behavioural (4 questions, 3 marks each, self-marked)
  {
    id: 'F1',
    displayId: 'F1',
    section: 'F',
    type: 'behavioural',
    topic: 'Introduction',
    marks: 3,
    prompt: 'Tell me about yourself.',
    hints: [
      'Your education, one security project or lab you did, what drew you to SOC work, and end on why you fit this role.',
    ],
    explanation:
      'Marking: 1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.',
  },
  {
    id: 'F2',
    displayId: 'F2',
    section: 'F',
    type: 'behavioural',
    topic: 'Motivation',
    marks: 3,
    prompt: 'Why do you want to join Tetra Pak, and why a SOC role?',
    hints: [
      'Research Tetra Pak’s food and packaging focus. Connect security to protecting production systems and the supply chain. Only mention what you have actually read or know.',
    ],
    explanation:
      'Marking: 1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.',
  },
  {
    id: 'F3',
    displayId: 'F3',
    section: 'F',
    type: 'behavioural',
    topic: 'Pressure',
    marks: 3,
    prompt:
      'Tell me about a project you managed under a tight deadline, or one that was not going well.',
    hints: [
      'Use STAR. Say what your own role was, what you changed, the result, and what you learned. College projects and internships are fine.',
    ],
    explanation:
      'Marking: 1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.',
  },
  {
    id: 'F4',
    displayId: 'F4',
    section: 'F',
    type: 'behavioural',
    topic: 'Communication',
    marks: 3,
    prompt:
      'How do you explain a security issue to someone who is not technical?',
    hints: [
      'Plain language, impact first, what you have done and what you need from them, no jargon. Example: telling a manager about a phishing incident.',
    ],
    explanation:
      'Marking: 1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.',
  },
];

// All questions in the complete bank (59 total)
export const ALL_QUESTIONS: Question[] = [
  ...CORE_ABC_QUESTIONS,
  ...HARDER_ABC_QUESTIONS,
  ...SHARED_DEF_QUESTIONS,
];

// Default active bank (Part 3 harder A/B/C + D/E/F)
export const QUESTIONS: Question[] = [
  ...HARDER_ABC_QUESTIONS,
  ...SHARED_DEF_QUESTIONS,
];

export function getQuestionsForSet(setId: QuestionSetId): Question[] {
  if (setId === 'core') {
    return [...CORE_ABC_QUESTIONS, ...SHARED_DEF_QUESTIONS];
  }
  if (setId === 'combined') {
    return SECTION_ORDER.flatMap((sec) => [
      ...CORE_ABC_QUESTIONS.filter((q) => q.section === sec),
      ...HARDER_ABC_QUESTIONS.filter((q) => q.section === sec),
      ...SHARED_DEF_QUESTIONS.filter((q) => q.section === sec),
    ]);
  }
  return [...HARDER_ABC_QUESTIONS, ...SHARED_DEF_QUESTIONS];
}

export function getSectionDisplayName(sectionId: SectionId, setId: QuestionSetId): string {
  if (sectionId === 'B' && setId === 'harder') {
    return 'Networking, OS and OT basics';
  }
  if (sectionId === 'B' && setId === 'combined') {
    return 'Networking, OS, web and OT basics';
  }
  return SECTION_MAP[sectionId].name;
}

export const QUESTION_MAP: Record<string, Question> = ALL_QUESTIONS.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<string, Question>
);
