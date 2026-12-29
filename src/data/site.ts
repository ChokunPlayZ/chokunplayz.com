// ============================================
// SITE DATA - Easy to edit!
// Just modify the values below to update your portfolio
// ============================================

// --- Your Profile ---
export const profile = {
    name: 'Chokun',
    intro: "I'm a self-taught fullstack engineer from Thailand. Come on in, there are six floors and a basement.",
    about: "I'm passionate about everything in technology, and engineering isn't only software. My field runs through mechanical, network, software and more, and I'm MTCNA certified. I love finding out new things, learning from others' mistakes, and improving on them.",
    titles: ['Developer', 'Network Engineer', 'Photographer', 'Mechanical Engineer', 'Maker', 'Homelabber'],
}

// --- SSH Key ---
// For the brave souls who want to give me server access 😎
export const sshKey = {
    publicKey: 'sk-ecdsa-sha2-nistp256@openssh.com AAAAInNrLWVjZHNhLXNoYTItbmlzdHAyNTZAb3BlbnNzaC5jb20AAAAIbmlzdHAyNTYAAABBBAKQHZ5U1UMEujs9jmDGPVaaRwtOC4Kr9ktIayaX683urECs+ZbiwNQJZrsQyel61O9vLEvlrCSS6dsdjXtbPMsAAAALc3NoOlRlcm1pdXM= chokun@ckl.moe',
    oneLiner: 'curl -fsSL https://ckl.moe/ssh.txt | sudo tee -a ~/.ssh/authorized_keys',
} as const

// --- Social Links ---
// `handle` is what the letterbox on the ground floor says
export const socials = [
    { name: 'GitHub', url: 'https://github.com/chokunplayz', handle: 'chokunplayz' },
    { name: 'X', url: 'https://x.com/chokuntweets', handle: 'chokuntweets' },
    { name: 'Instagram', url: 'https://instagram.com/chokunplayz', handle: 'chokunplayz' },
    { name: 'TikTok', url: 'https://tiktok.com/@realchokunplayz', handle: 'realchokunplayz' },
    { name: 'Email', url: 'mailto:chokunplayz@ckl.moe', handle: 'chokunplayz@ckl.moe' },
]

// --- Projects ---
// Add your projects here with the tech stack used.
// `type` picks the little drawing on the drawer: hardware, app, service or library.
// `old: true` draws a cardboard box instead, for retired projects.
export interface Project {
    name: string
    type: 'hardware' | 'app' | 'service' | 'library'
    old?: boolean
    description: string
    links: Array<{ label: string; url: string }>
    tech: Array<string>
}

export const projects: Array<Project> = [
    {
        name: 'PicHaus',
        type: 'service',
        description: 'Photo hosting and sharing, by photographers, for photographers.',
        links: [{ label: 'Website', url: 'https://pic.haus/' }],
        tech: ['Docker', 'Astro', 'TanStack Start', 'ElysiaJS', 'PostgreSQL'],
    },
    {
        name: 'Meemai',
        type: 'app',
        description: 'Smart tracker for Thai manga and light novels.',
        links: [
            { label: 'Website', url: 'https://meemai.ckl.moe' },
            { label: 'Repo', url: 'https://github.com/ChokunPlayZ/meemai' },
        ],
        tech: ['Next.js', 'TailwindCSS', 'Node.js', 'PostgreSQL'],
    },
    {
        name: 'Haier-Zigbee',
        type: 'hardware',
        description: 'Gets your Haier AC onto Zigbee.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/haier-zigbee' }],
        tech: ['ESP32', 'Zigbee', 'C++', 'Home Assistant', 'ESP-IDF', 'FreeRTOS'],
    },
    {
        name: 'BC250 Power Control',
        type: 'hardware',
        description: 'Power controller for the BC-250.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/BC-250-Ctrl' }],
        tech: ['ESP32', 'C++', 'ESP-IDF', 'FreeRTOS'],
    },
    {
        name: 'listen.moe mac toolbar',
        type: 'app',
        description: 'A macOS toolbar app for listen.moe.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/listen-moe-mac-toolbar' }],
        tech: ['Swift', 'macOS', 'listen.moe'],
    },
    {
        name: 'PicHaus-OSS',
        type: 'service',
        old: true,
        description: 'The original self-hosted one. Now deprecated.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/PicHaus' }],
        tech: ['Docker', 'Nuxt.js', 'Prisma', 'PostgreSQL', 'TailwindCSS'],
    },
    {
        name: 'Sofafin',
        type: 'app',
        description: 'Jellyfin client for Gamescope and controllers.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/sofafin' }],
        tech: ['Rust', 'Slint', 'Jellyfin'],
    },
    {
        name: 'MCM',
        type: 'service',
        description: 'Minecraft Container Manager, self-hosted.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/Minecraft-Container-Manager' }],
        tech: ['Docker', 'Minecraft', 'Node.js', 'TypeScript', 'React', 'TailwindCSS', 'Go'],
    },
    {
        name: 'php-postgres',
        type: 'library',
        description: 'PHP container with PostgreSQL support baked in.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/php-postgres' }],
        tech: ['Docker', 'PHP', 'PostgreSQL'],
    },
    {
        name: 'ckl.moe',
        type: 'app',
        description: "This site. You're standing in it.",
        links: [{ label: 'Repo', url: 'https://github.com/chokunplayz/chokunplayz.com' }],
        tech: ['React', 'TailwindCSS', 'TanStack Start'],
    },
    {
        name: 'Tool',
        type: 'app',
        description: 'On-device tech tool for everyone.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/tool' }],
        tech: ['Docker', 'TanStack Start', 'React', 'TailwindCSS'],
    },
    {
        name: 'hookInspector',
        type: 'service',
        description: 'A simple webhook inbox for developers.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/hookInspector' }],
        tech: ['Vite', 'React', 'TailwindCSS', 'Node.js', 'PostgreSQL'],
    },
    {
        name: 'OpenStick WebUI',
        type: 'service',
        description: 'Device-native web console for Debian OpenStick dongles.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/openstick-webui' }],
        tech: ['Go', 'TypeScript', 'React', 'Vite', 'Linux'],
    },
    {
        name: 'OpenStick MF800H',
        type: 'hardware',
        description: 'Backup-first Debian flasher and recovery helper for the MF800H.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/openstick-mf800h' }],
        tech: ['Python', 'Linux', 'MSM8916', 'OpenStick'],
    },
    {
        name: 'OpenStick LCD',
        type: 'hardware',
        description: 'Standalone screen and button daemon for the MF800H LCD.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/openstick-lcd' }],
        tech: ['Python', 'Linux', 'systemd', 'OpenStick'],
    },
    {
        name: 'UZ801 LED Fix',
        type: 'hardware',
        description: 'Device-tree fix for the onboard LEDs on the UZ801 v3.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/uz801-dtc-led-fix' }],
        tech: ['Device Tree', 'Python', 'Linux', 'OpenStick'],
    },
    {
        name: 'Drivarr',
        type: 'service',
        description: 'Linux drive-diagnostics daemon with SMART telemetry and benchmarks.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/Drivarr' }],
        tech: ['Go', 'TypeScript', 'React', 'MUI', 'Linux'],
    },
    {
        name: 'Pico Time',
        type: 'hardware',
        description: 'Raspberry Pi Pico W GNSS navigation dashboard with PPS timing.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/pico-time' }],
        tech: ['Raspberry Pi Pico', 'C++', 'GNSS', 'PlatformIO'],
    },
    {
        name: 'poormanwebctrl',
        type: 'app',
        description: 'Go CLI and guided TUI for provisioning a self-hosted web server.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/poormanwebctrl' }],
        tech: ['Go', 'Linux', 'TUI'],
    },
    {
        name: 'Firefly VS Code',
        type: 'app',
        description: 'VS Code extension for uploading Python code to Makeblock Firefly boards.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/firefly-vscode' }],
        tech: ['TypeScript', 'VS Code', 'SerialPort', 'Makeblock'],
    },
    {
        name: 'release-grabber',
        type: 'service',
        description: 'Lightweight Bun bot that watches SubsPlease IRC for pyMedusa.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/release-grabber' }],
        tech: ['Bun', 'TypeScript', 'IRC', 'Docker'],
    },
    {
        name: 'MakeX 2022',
        type: 'hardware',
        description: 'Little First robot code and resources for MakeX 2022.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/makex-2022-little-first' }],
        tech: ['Python', 'Makeblock', 'NovaPi'],
    },
    {
        name: 'MakeX 2023',
        type: 'hardware',
        description: 'Mango Sticky Rice robot code and 3D models for MakeX 2023.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/MakeX-2023-Mango-Sticky-Rice' }],
        tech: ['Python', 'Makeblock', 'NovaPi', '3D Printing'],
    },
    {
        name: 'MakeX Live',
        type: 'app',
        description: 'Remote-controlled MakeX competition timer with an OBS overlay.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/makex-live' }],
        tech: ['Next.js', 'Express', 'Node.js', 'TypeScript', 'WebSocket'],
    },
    {
        name: 'yes-bot',
        type: 'service',
        description: 'A Discord bot that just replies with yes.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/yes-bot' }],
        tech: ['JavaScript', 'Node.js', 'Discord.js'],
    },
    {
        name: 'Atmosphere Connect',
        type: 'hardware',
        description: 'Home Assistant integration for the Atmosphere 101076TH air purifier.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/Atmosphere-Home-Assistant' }],
        tech: ['Raspberry Pi Pico', 'C++', 'MQTT', 'Home Assistant', 'PlatformIO'],
    },
    {
        name: 'QuestionBoard',
        type: 'service',
        description: 'Speaker question intake and live management system.',
        links: [
            { label: 'Frontend', url: 'https://github.com/ChokunPlayZ/questionboard-frontend' },
            { label: 'Backend', url: 'https://github.com/ChokunPlayZ/questionboard-backend' },
        ],
        tech: ['Next.js', 'Express', 'TypeScript', 'Socket.io', 'PostgreSQL', 'Redis', 'Docker'],
    },
]

// --- Experiences ---
// `room` picks how the room behind it is drawn: lab or classroom
export const experiences = [
    // {
    //     company: 'Zexus Innovation Hub ,Co.Ltd',
    //     position: 'Group Cheif Information Officer',
    //     period: '2025 - Present',
    //     description: 'Leading the company towards more stustainsable and reliable IT environment.',
    //     type: 'work',
    // },
    {
        company: 'Thai-Nichi Institute of Technology',
        period: '2024 to now',
        description: "I'm studying Information Technology here.",
        room: 'lab',
    },
    {
        company: 'Assumption College Sriracha',
        period: '2021 to 2023',
        description: 'I studied in the Computer Science Programme and joined many clubs and activities.',
        room: 'classroom',
    },
] as const
