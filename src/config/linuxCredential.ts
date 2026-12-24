import { publicAssetUrl } from './portfolio';

export interface LinuxCompetencyItem {
  id: string;
  statement: string;
  command: string;
  sampleOutput: string;
  explanation: string;
}

export const LINUX_UNHATCHED_META = {
  sheetWidth: 926,
  sheetHeight: 720,
  recipient: 'Sudip Pangali',
  title: 'Statement of Achievement',
  courseName: 'Linux Unhatched',
  issuerLine:
    'has successfully achieved student level credential for completing the Linux Unhatched course, provided by Cisco Networking Academy in collaboration with NDG.',
  issuedDate: 'Oct 12, 2026',
  signerName: 'Lynn Bloomer',
  signerTitle: 'Director, Cisco Networking Academy',
  imageSrc: publicAssetUrl('assets/aistudio/image_00004cc5.png'),
  crops: {
    ciscoLogo: { boxX: 78, boxY: 70, boxWidth: 186, boxHeight: 48 },
    ndgLogo: { boxX: 500, boxY: 72, boxWidth: 138, boxHeight: 45 },
    verifiedBadge: { boxX: 90, boxY: 554, boxWidth: 95, boxHeight: 95 },
    qrCode: { boxX: 205, boxY: 565, boxWidth: 72, boxHeight: 72 },
    signatureBlock: { boxX: 485, boxY: 569, boxWidth: 268, boxHeight: 83 },
  },
} as const;

export const LINUX_UNHATCHED_SKILLS: readonly LinuxCompetencyItem[] = [
  {
    id: 'cli-basics',
    statement: 'Understand the basics of using the Linux command line.',
    command: 'uname -sr && whoami',
    sampleOutput: 'Linux 6.8.0\nsudip',
    explanation: 'Identifies the running kernel version and active shell user directly from the CLI.',
  },
  {
    id: 'navigate-directories',
    statement: 'Navigate home and system directories and listing files in various locations.',
    command: 'cd /etc && ls -la | head -n 5',
    sampleOutput: 'drwxr-xr-x 94 root root 4096 Oct 12 09:10 .\ndrwxr-xr-x 20 root root 4096 Oct 12 08:42 ..\n-rw-r--r--  1 root root 3028 hostname',
    explanation: 'Moves across system directories and lists file metadata including hidden entries.',
  },
  {
    id: 'manage-files',
    statement: 'Create, move and delete files and directories under the home directory.',
    command: 'mkdir -p ~/notes && mv draft.txt ~/notes/final.txt',
    sampleOutput: 'Moved draft.txt -> /home/sudip/notes/final.txt',
    explanation: 'Organizes workspace folders cleanly without leaving orphaned files behind.',
  },
  {
    id: 'search-extract',
    statement: 'Search and extract data from files in the home directory.',
    command: 'grep -ni "error" ~/logs/app.log',
    sampleOutput: '14:ERROR timeout connecting to gateway\n42:ERROR retry limit reached',
    explanation: 'Filters matching lines case-insensitively along with exact line numbers.',
  },
  {
    id: 'shell-scripting',
    statement: 'Turn repetitive commands into simple scripts.',
    command: '#!/bin/bash\nfor f in *.log; do wc -l "$f"; done',
    sampleOutput: '128 access.log\n 46 app.log',
    explanation: 'Automates multi-file tasks cleanly using loops and reusable bash scripts.',
  },
  {
    id: 'filesystem-layout',
    statement: 'Describe where various types of information are stored on a Linux system.',
    command: 'ls -d /etc /var/log /home /tmp /usr/bin',
    sampleOutput: '/etc  /home  /tmp  /usr/bin  /var/log',
    explanation: 'Config files live in /etc, logs in /var/log, user data in /home, and binaries in /usr/bin.',
  },
  {
    id: 'network-config',
    statement: 'Query vital networking configuration.',
    command: 'ip -brief addr show',
    sampleOutput: 'lo     UNKNOWN  127.0.0.1/8\neth0   UP       192.168.1.24/24',
    explanation: 'Displays active network interfaces, link states, and assigned IP addresses concisely.',
  },
  {
    id: 'user-management',
    statement: 'Manage various types of users on a Linux system.',
    command: 'id && groups',
    sampleOutput: 'uid=1000(sudip) gid=1000(sudip) groups=1000(sudip),27(sudo)',
    explanation: 'Inspects user IDs, primary groups, and administrative privilege memberships.',
  },
  {
    id: 'permissions-ownership',
    statement: 'Understand and manipulate file permissions and ownership settings.',
    command: 'chmod 750 deploy.sh && chown sudip:sudip deploy.sh',
    sampleOutput: '-rwxr-x--- 1 sudip sudip 842 Oct 12 10:15 deploy.sh',
    explanation: 'Grants owner full access, group read/execute access, and blocks public access.',
  },
] as const;
