// ============================================
// SITE DATA - Easy to edit!
// Just modify the values below to update your portfolio
// ============================================

// --- Your Profile ---
export const profile = {
    name: 'Chokun',
    tagline: 'Self-taught Fullstack Engineer from Thailand 🇹🇭',
    about: `I'm passionate about everything in technology. Since engineering is not only in software, my field expands beyond that. from mechanical, network, software, and more. I love finding out new things. Knowledge exists all around us, and I'm all about discovering it, learning from others' mistakes, and improving on them.`,
    email: 'chokunplayz@ckl.moe',
    titles: ['Developer', 'Network Engineer', 'Photographer', 'Mechanical Engineer', 'Maker', 'Homelabber'],
}

// --- SSH Key ---
// For the brave souls who want to give me server access 😎
export const sshKey = {
    publicKey: 'sk-ecdsa-sha2-nistp256@openssh.com AAAAInNrLWVjZHNhLXNoYTItbmlzdHAyNTZAb3BlbnNzaC5jb20AAAAIbmlzdHAyNTYAAABBBAKQHZ5U1UMEujs9jmDGPVaaRwtOC4Kr9ktIayaX683urECs+ZbiwNQJZrsQyel61O9vLEvlrCSS6dsdjXtbPMsAAAALc3NoOlRlcm1pdXM= chokun@ckl.moe',
    oneLiner: 'curl -fsSL https://ckl.moe/ssh.txt | sudo tee -a ~/.ssh/authorized_keys',
    description: 'My SSH public key - Feel free to add it to your server! 🔐',
} as const

// --- Social Links ---
export const socials = [
    { name: 'GitHub', url: 'https://github.com/chokunplayz', icon: 'github' },
    { name: 'X', url: 'https://x.com/chokuntweets', icon: 'twitter' },
    {
        name: 'Instagram',
        url: 'https://instagram.com/chokunplayz',
        icon: 'instagram',
    },
    {
        name: 'TikTok',
        url: 'https://tiktok.com/@realchokunplayz',
        icon: 'tiktok',
    },
    { name: 'Email', url: 'mailto:chokunplayz@ckl.moe', icon: 'mail' },
] as const

// --- Projects ---
// Add your projects here with the tech stack used
export const projects = [
    {
        name: 'PicHaus',
        description: 'an Intelligent Photo hosting and sharing service, built by photographers for photographers',
        links: [{ label: 'Website', url: 'https://pic.haus/' }],
        tech: ['Docker', 'Astro', 'TanStack Start', 'ElysiaJS', 'PostgreSQL'],
    },
    {
        name: 'MCM',
        description: 'Minecraft Container Manager, a self-hosted Containerized Minecraft server manager.',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/Minecraft-Container-Manager' }],
        tech: ['Docker', 'Minecraft', 'Node.js', 'TypeScript', 'React', 'TailwindCSS', 'GO'],
    },
    {
        name: 'Tool',
        description: 'a on device tech tool for everyone',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/tool' }],
        tech: ['Docker', 'Tanstack Start', 'React', 'TailwindCSS']
    },
    {
        name: 'ckl.moe',
        description: 'Personal portfolio website built with TanStack Start',
        links: [{ label: 'Repo', url: 'https://github.com/chokunplayz/chokunplayz.com' }],
        tech: ['React', 'TailwindCSS', 'TanStack Start'],
    },
    {
        name: 'PicHaus-OSS',
        description: '(Deprecated) The original self-hosted picture hosting service, succeeded by PicHaus',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/PicHaus' }],
        tech: ['Docker', 'Nuxt.JS', 'Prisma', 'PostgreSQL', 'TailwindCSS'],
    },
    {
        name: 'PicHaus',
        description: 'All New Refreshed PicHaus, built with Astro Tanstack Start and ElysiaJS.',
        links: [{ label: 'Website', url: 'https://pic.haus/' }],
        tech: ['Astro', 'TanStack Start', 'ElysiaJS', 'PostgreSQL'],
    },
    {
        name: 'Haier-Zigbee',
        description: 'ESP32 Based Zigbee adapter for your Haier AC',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/haier-zigbee' }],
        tech: ['ESP32', 'Zigbee', 'C++', 'Home Assistant', 'ESP-IDF', 'FreeRTOS'],
    },
    {
        name: 'Meemai',
        description: 'Inteligent Thai Manga/LN Tracker',
        links: [
            { label: 'Repo', url: 'https://github.com/ChokunPlayZ/meemai' },
            { label: 'Website', url: 'https://meemai.ckl.moe' },
        ],
        tech: ['Next.JS', 'TailwindCSS', 'Node.JS', 'PostgreSQL'],
    },
    {
        name: 'hookInspector',
        description: 'simple webhook inbox for developers',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/hookInspector' }],
        tech: ['Vite', 'React', 'TailwindCSS', 'Node.JS', 'PostgreSQL'],
    },
    {
        name: 'php-postgres',
        description: 'simple Docker Container for PHP with PostgreSQL support baked right in',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/php-postgres' }],
        tech: ['Docker', 'PHP', 'PostgreSQL'],
    },
    {
        name: 'listen.moe mac toolbar',
        description: 'A macOS toolbar app for listen.moe',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/listen-moe-mac-toolbar' }],
        tech: ['Swift', 'macOS', 'listen.moe'],
    },
    {
        name: 'BC250 Power Control',
        description: 'Power Controller firmware for BC-250 Board, on ESP32',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/BC-250-Ctrl' }],
        tech: ['ESP32', 'C++', 'ESP-IDF', 'FreeRTOS'],
    },
    {
        name: 'Sofafin',
        description: 'Jellyfin Client optimized for Gamescope/Controller',
        links: [{ label: 'Repo', url: 'https://github.com/ChokunPlayZ/sofafin' }],
        tech: ['C++', 'Qt', 'Jellyfin'],
    }
] as const

// --- Experiences ---
export const experiences = [
    // {
    //     company: 'Zexus Innovation Hub ,Co.Ltd',
    //     position: 'Group Cheif Information Officer',
    //     period: '2025 - Present',
    //     description: 'Leading the company towards more stustainsable and reliable IT environment.',
    //     type: 'work',
    // },
    {
        company: 'Thai-Nichi Institute Of Technology',
        position: 'Information Technology',
        period: '2024 - Present',
        description: 'Studying Information Technology.',
        type: 'education',
    },
    {
        company: 'Assumption College Sriracha',
        position: 'Computer Science Programme',
        period: '2021 - 2023',
        description: 'Studied Computer Science, Participated in many clubs and activities.',
        type: 'education',
    },
] as const
