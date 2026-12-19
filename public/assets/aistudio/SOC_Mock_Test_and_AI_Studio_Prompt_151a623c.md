# SOC Mock Test and AI Studio Prompt

*Practice set for your Tetra Pak campus test on Monday, 21 December 2026. These are my own practice questions based on likely topics, not Tetra Pak’s real test.*

## How to use this

1. Open Google AI Studio and start a new app in Build mode.
2. Paste Part 1 and Part 2 below into the prompt box, in that order.
3. Run the app, take the test, then use Retake for a shuffled version.

## Part 1: Prompt for Google AI Studio

Build a single-page web app called SOC Mock Test Arena. It simulates a 45-minute online technical test for a SOC (Security Operations Center) analyst campus placement, so I can practise under timed conditions. Use React, TypeScript and Tailwind. No backend, no login, no external APIs or API keys. Everything runs in the browser.

**Question data**

The full question bank is in Part 2 below. Convert it into a typed file (questions.ts) without changing any question text, options, answers, marks or explanations. Use this type:

type Question = { id: string; section: ‘A’|’B’|’C’|’D’|’E’|’F’; type: ‘mcq’|’scenario’|’sql’|’python’|’behavioural’; topic: string; marks: number; prompt: string; scenario?: string; options?: string\[\]; answerIndex?: number; modelAnswer?: string; explanation: string; hints?: string\[\] }

Sections: A Security fundamentals, B Networking/OS/web basics, C Scenarios, D SQL, E Python/DSA, F Behavioural. Total 54 marks.

**Screens and behaviour**

1. Home: title, short description, a table of sections (name, number of questions, marks), the rules, and two toggles. Strict mode (default on) counts every time the window loses focus or the tab changes, shows a warning each time, and blocks pasting into answer boxes, like real proctored assessments do. Practice mode turns off the timer and shows the explanation right after each answer. A big Start button.
2. Test screen: a sticky top bar with a large countdown from 45:00 (amber under 10 minutes, red under 5), the current section name and the answered count. A question palette grid of numbered buttons, grouped by section and colour-coded for current, answered, flagged and unanswered. The main question card has Previous, Next, Flag for review and Clear answer. Submit opens a confirmation showing unanswered and flagged counts. Auto-submit at 00:00. Keyboard shortcuts: A to D choose an option, N next, P previous, F flag. Compute the timer from timestamps so it stays accurate if the tab is throttled, and keep it if the page refreshes.
3. Question types: mcq and scenario show radio options, and scenario also shows a highlighted scenario box above the options. sql and python show a monospace textarea with spellcheck off, Tab inserting four spaces and a line count. behavioural shows a textarea plus a 60-second speak-out timer I can start and stop; hints stay hidden until review.
4. Results and review: a score card with the total and per-section percentages as bars, time spent per question, and my tab-switch count. mcq and scenario are auto-marked. sql, python and behavioural are self-marked: show my answer beside the model answer, let me set my own marks from 0 up to the maximum, and update the totals live. For every question list my answer, the correct answer and the explanation. Show weak topics (topics where I lost marks) with a suggestion to revise them. Readiness band: 75% or above is Ready, 55 to 74% is Nearly there, below 55% is Needs focus.
5. History: save each attempt (date, score, section scores, time taken) in localStorage inside try/catch with an in-memory fallback, and show a simple trend chart. A Retake button shuffles option order within each mcq and question order within each section, keeping the section order.
6. A Copy results button that copies a plain-text summary.

**Design**

Calm, professional and distraction-free. Light and dark themes, readable type, strong contrast, visible focus states, keyboard accessible, responsive for laptop and phone. Do not add features I did not ask for. If something is unclear, make a sensible choice and tell me.

## Part 2: Question bank

Format: options are A to D, the answer follows each question. Tables for the SQL section: logins(id, username, ip, status, login\_time) where status is ‘success’ or ‘failed’, and users(username, department).

### Section A: Security fundamentals (12 questions, 1 mark each)

**A1** (topic: SIEM) What best describes a SIEM? A) A tool that blocks malicious traffic inline | B) A platform that collects and correlates logs from many sources and raises alerts | C) An agent that encrypts files on endpoints | D) A scanner that finds open ports Answer: B. Explanation: A SIEM centralises logs, correlates events, raises alerts and keeps history for investigation.

**A2** (topic: CIA triad) What does the CIA triad stand for? A) Control, Integrity, Authentication | B) Confidentiality, Integrity, Availability | C) Confidentiality, Identity, Authorisation | D) Compliance, Integrity, Auditing Answer: B. Explanation: The three core goals are keeping data secret, unaltered and accessible.

**A3** (topic: IDS vs IPS) Which statement is correct? A) An IDS blocks traffic inline, an IPS only alerts | B) An IDS detects and alerts, an IPS sits inline and can block | C) Both only generate alerts | D) Both only run on endpoints Answer: B. Explanation: Detection systems alert; prevention systems sit in the traffic path and can stop it.

**A4** (topic: Windows events) Windows Event ID 4625 records: A) A successful logon | B) A failed logon | C) A new process creation | D) A user account creation Answer: B. Explanation: 4624 is a successful logon, 4688 a new process, 4720 a created account.

**A5** (topic: Windows events) Which event suggests someone cleared the Security log, a classic red flag? A) 4624 | B) 4672 | C) 1102 | D) 4688 Answer: C. Explanation: Attackers clear logs to hide their tracks, so 1102 deserves attention.

**A6** (topic: IOC vs TTP) An IOC (indicator of compromise) is: A) A description of attacker behaviour mapped to MITRE ATT&CK | B) Evidence such as a malicious IP, domain or file hash | C) A type of firewall rule | D) A vulnerability scan report Answer: B. Explanation: Behaviour descriptions are TTPs. IOCs are easy for attackers to change.

**A7** (topic: Attacks) An email pretends to be from a bank and asks the user to log in through a link. This attack is: A) Tailgating | B) Phishing | C) Shoulder surfing | D) Baiting Answer: B. Explanation: Deceptive messages that trick users into giving credentials or running files are phishing.

**A8** (topic: Alert quality) In a SOC, a false negative is: A) An alert on harmless activity | B) A real attack that raised no alert | C) A correct alert on a real attack | D) Correctly ignoring harmless activity Answer: B. Explanation: It is the dangerous one, because nobody is looking at the attack.

**A9** (topic: Authentication) Which is an example of multi-factor authentication? A) Password plus a security question | B) Password plus a one-time code from an authenticator app | C) Two different passwords | D) A very long passphrase Answer: B. Explanation: MFA needs two different factor types. A password and a security question are both something you know.

**A10** (topic: Tools) Which tool automates response actions using playbooks? A) SOAR | B) IDS | C) VPN | D) Proxy Answer: A. Explanation: SOAR orchestrates tools and automates repeatable response steps.

**A11** (topic: Containment) A laptop is probably infected. What is the best immediate step that also preserves evidence? A) Reimage it straight away | B) Isolate it from the network using EDR and leave it powered on | C) Delete the user’s account | D) Wait until the user logs a ticket Answer: B. Explanation: Isolation stops spread, and keeping it on preserves memory and running processes for investigation.

**A12** (topic: Principles) The principle of least privilege means: A) Everyone gets admin rights to avoid delays | B) Users get only the access needed for their job | C) Passwords must be changed monthly | D) Only managers may access logs Answer: B. Explanation: Less access means less damage if an account is compromised.

### Section B: Networking, OS and web basics (8 questions, 1 mark each)

**B1** (topic: Ports) Which port does HTTPS use by default? A) 22 | B) 80 | C) 443 | D) 25 Answer: C. Explanation: 22 is SSH, 80 is HTTP, 25 is SMTP.

**B2** (topic: DNS) Which protocol translates domain names into IP addresses? A) DHCP | B) DNS | C) ARP | D) SNMP Answer: B. Explanation: DNS maps names to IP addresses.

**B3** (topic: OSI) Which OSI layer does a router mainly operate at? A) Layer 2 Data Link | B) Layer 3 Network | C) Layer 4 Transport | D) Layer 7 Application Answer: B. Explanation: Routers forward packets using IP addresses, which is Layer 3.

**B4** (topic: TCP) What is the order of the TCP three-way handshake? A) SYN, ACK, SYN-ACK | B) SYN, SYN-ACK, ACK | C) ACK, SYN, SYN-ACK | D) SYN-ACK, SYN, ACK Answer: B. Explanation: The client sends SYN, the server replies SYN-ACK, the client sends ACK.

**B5** (topic: Attacks) A server receives thousands of SYN packets and the handshakes are never completed. This most resembles: A) SQL injection | B) A SYN flood denial-of-service attack | C) Phishing | D) Cross-site scripting Answer: B. Explanation: Half-open connections exhaust the server’s connection table.

**B6** (topic: Linux) Which command shows new lines of a log as they are written? A) cat auth.log | B) head -n 5 auth.log | C) tail -f auth.log | D) ls auth.log Answer: C. Explanation: tail -f follows the end of the file live.

**B7** (topic: Linux) Which command finds lines containing Failed password in /var/log/auth.log? A) grep ‘Failed password’ /var/log/auth.log | B) find ‘Failed password’ /var/log/auth.log | C) ls ‘Failed password’ /var/log/auth.log | D) cd ‘Failed password’ /var/log/auth.log Answer: A. Explanation: grep searches text inside files; find searches for file names.

**B8** (topic: Web security) What is the best primary defence against SQL injection? A) Longer passwords | B) Parameterised queries (prepared statements) | C) Antivirus on the server | D) Hiding the login page Answer: B. Explanation: Parameterised queries keep user input separate from SQL code.

### Section C: Scenarios (4 questions, 2 marks each)

**C1** (topic: Phishing response) Scenario: Three users report an email that appears to come from the CEO and urgently asks them to open an attachment. Two of them already opened it. What is the best response? A) Wait for the CEO to confirm before doing anything | B) Check the sender and headers, review the two users’ endpoint activity and isolate the machines if anything is suspicious, and search for and block the email organisation-wide | C) Delete the email from the three mailboxes and close the ticket | D) Reset the CEO’s password and take no other action Answer: B. Explanation: Investigate and contain without assuming either way. Check SPF and DKIM, document, and escalate to L2. Release the machines if it proves harmless.

**C2** (topic: Impossible travel) Scenario: Your SIEM alerts that one account logged in from India and, ten minutes later, from Germany. What do you do first? A) Disable the account without checking anything | B) Check whether the logins succeeded, whether MFA and a VPN were involved, and what the account did afterwards, then reset the password and kill sessions if it looks suspicious | C) Close it, since the user may be travelling | D) Email the user’s manager Answer: B. Explanation: Ten minutes apart is physically impossible, so the user’s history helps but does not clear it. Verify before acting.

**C3** (topic: Brute force) Scenario: One external IP has hundreds of failed logons (Event 4625) across many accounts, followed by a single success (4624) on one account. What is the likely situation and best next step? A) Users forgot their passwords, no action | B) Password spraying or brute force with a probable compromise: treat the successful account as compromised, reset credentials, kill sessions, review its activity, block the IP and escalate | C) Only block the IP and close the ticket | D) Wait to see if more failures occur Answer: B. Explanation: A success after a burst of failures is the key signal. Assume the account is compromised until proven otherwise.

**C4** (topic: Alert tuning) Scenario: Your SIEM raises about 300 alerts a shift, most from one rule that fires when a vulnerability scanner runs its scheduled scan. What is the best action? A) Disable the rule permanently | B) Confirm the source is the approved scanner, then tune or whitelist it with approval, document the change, and keep alerting on unusual scanner behaviour | C) Ignore every alert from that rule | D) Escalate all 300 alerts to L2 Answer: B. Explanation: Reduce noise safely: verify, get approval, document, and keep coverage for abnormal behaviour.

### Section D: SQL (3 questions, 2 marks each, self-marked)

**D1** (topic: GROUP BY) Write a query that shows how many failed logins each username has, highest first. Model answer:

```sql
SELECT username, COUNT(*) AS failed_count
FROM logins
WHERE status = 'failed'
GROUP BY username
ORDER BY failed_count DESC;
```

Explanation: WHERE filters rows before grouping. 1 mark for WHERE and GROUP BY, 1 mark for COUNT and the descending order.

**D2** (topic: HAVING) Show only the usernames with more than five failed logins. Model answer:

```sql
SELECT username, COUNT(*) AS failed_count
FROM logins
WHERE status = 'failed'
GROUP BY username
HAVING COUNT(*) > 5;
```

Explanation: HAVING filters groups after aggregation, WHERE filters rows before it. 1 mark for HAVING, 1 mark for the rest being correct.

**D3** (topic: DISTINCT, password spraying) One IP trying many different usernames suggests password spraying. List the IPs with failed logins against more than three distinct usernames, with how many usernames each tried. Model answer:

```sql
SELECT ip, COUNT(DISTINCT username) AS usernames_tried
FROM logins
WHERE status = 'failed'
GROUP BY ip
HAVING COUNT(DISTINCT username) > 3;
```

Explanation: COUNT(DISTINCT ...) counts unique usernames, not rows. 1 mark for DISTINCT, 1 mark for GROUP BY ip with HAVING.

### Section E: Python and DSA (4 questions, 2 marks each, self-marked)

Marking: 2 for correct and sensible edge cases, 1 for the right idea with small bugs, 0 otherwise.

**E1** (topic: Log parsing, dictionary) Given log lines like `2026-12-19 10:15:02 FAILED user=alice ip=10.0.0.5`, write a function that returns a dictionary of failed-attempt counts per IP. Model answer:

```python
def failed_per_ip(lines):
    counts = {}
    for line in lines:
        if 'FAILED' in line:
            ip = line.split('ip=')[1].split()[0]
            counts[ip] = counts.get(ip, 0) + 1
    return counts
```

Explanation: O(n) time. Strong answers mention skipping lines without an ip field.

**E2** (topic: Stack) Write a function that returns True if a string of brackets ()\[\]{} is valid, meaning every opener is closed in the correct order. Model answer:

```python
def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
```

Explanation: A stack gives O(n) time. Assumes the string contains only bracket characters.

**E3** (topic: Hash map) Given a list of numbers and a target, return the indices of the two numbers that add up to the target. Model answer:

```python
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []
```

Explanation: One pass with a hash map is O(n), versus O(n squared) for two nested loops.

**E4** (topic: Strings, counting) Return the first non-repeating character in a string, or None if there is none. Model answer:

```python
from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for ch in s:
        if counts[ch] == 1:
            return ch
    return None
```

Explanation: Count first, then scan in the original order. O(n) time.

### Section F: Behavioural (4 questions, 3 marks each, self-marked)

Marking: 1 mark for a clear structure (situation, action, result), 1 mark for a specific example or detail, 1 mark for relevance to SOC or Tetra Pak. Aim for 60 seconds.

**F1** (topic: Introduction) Tell me about yourself. Hints: Your education, one security project or lab you did, what drew you to SOC work, and end on why you fit this role.

**F2** (topic: Motivation) Why do you want to join Tetra Pak, and why a SOC role? Hints: Research Tetra Pak’s food and packaging focus. Connect security to protecting production systems and the supply chain. Only mention what you have actually read or know.

**F3** (topic: Pressure) Tell me about a project you managed under a tight deadline, or one that was not going well. Hints: Use STAR. Say what your own role was, what you changed, the result, and what you learned. College projects and internships are fine.

**F4** (topic: Communication) How do you explain a security issue to someone who is not technical? Hints: Plain language, impact first, what you have done and what you need from them, no jargon. Example: telling a manager about a phishing incident.
