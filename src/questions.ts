import { Question, SectionId, SectionMeta } from './types';

export const TEST_DURATION_SECONDS = 45 * 60; // 45 minutes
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
    description: 'Core SOC concepts, SIEM, IDS/IPS, Windows event IDs, authentication, and containment.',
  },
  {
    id: 'B',
    name: 'Networking, OS and web basics',
    shortName: 'Networking/OS/web basics',
    questionCount: 8,
    totalMarks: 8,
    selfMarked: false,
    description: 'Ports, DNS, OSI layers, TCP handshake, SYN floods, Linux log commands, and SQL injection.',
  },
  {
    id: 'C',
    name: 'Scenarios',
    shortName: 'Scenarios',
    questionCount: 4,
    totalMarks: 8,
    selfMarked: false,
    description: 'Triage and response decisions for phishing, impossible travel, brute force, and alert tuning.',
  },
  {
    id: 'D',
    name: 'SQL',
    shortName: 'SQL',
    questionCount: 3,
    totalMarks: 6,
    selfMarked: true,
    description: 'Write analytical queries over login telemetry using GROUP BY, HAVING, and DISTINCT.',
  },
  {
    id: 'E',
    name: 'Python and DSA',
    shortName: 'Python/DSA',
    questionCount: 4,
    totalMarks: 8,
    selfMarked: true,
    description: 'Log parsing, valid brackets, two sum, and first unique character. 2 for correct and sensible edge cases, 1 for the right idea with small bugs, 0 otherwise.',
  },
  {
    id: 'F',
    name: 'Behavioural',
    shortName: 'Behavioural',
    questionCount: 4,
    totalMarks: 12,
    selfMarked: true,
    description: '1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.',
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

export const QUESTIONS: Question[] = [
  // Section A: Security fundamentals (12 questions, 1 mark each)
  {
    id: 'A1',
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

  // Section D: SQL (3 questions, 2 marks each, self-marked)
  {
    id: 'D1',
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

export const QUESTION_MAP: Record<string, Question> = QUESTIONS.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<string, Question>
);
