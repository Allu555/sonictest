
"use client";

import { Bell, ChevronRight, Moon, Palette, Shield } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const settingsItems = [
    { icon: Bell, title: 'Notifications', description: 'Manage push notifications' },
    { icon: Shield, title: 'Privacy', description: 'Control your data and privacy settings' },
    { icon: Palette, title: 'Appearance', description: 'Customize the look and feel' },
];

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDarkMode = theme === 'dark';

    const toggleTheme = () => {
        setTheme(isDarkMode ? 'light' : 'dark');
    };

    if (!mounted) {
        return null; 
    }

    return (
        <div className="container mx-auto max-w-md p-4">
            <h1 className="text-3xl font-bold tracking-tight mb-6">Settings</h1>
            <div className="space-y-4">
                <div className="p-4 bg-card rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Moon className="text-muted-foreground" />
                            <div>
                                <p className="font-medium">Dark Mode</p>
                                <p className="text-sm text-muted-foreground">
                                    {isDarkMode ? 'Enabled' : 'Disabled'}
                                </p>
                            </div>
                        </div>
                        <Switch checked={isDarkMode} onCheckedChange={toggleTheme} />
                    </div>
                </div>
                
                <div className="p-2 bg-card rounded-lg">
                    <ul className="divide-y divide-border">
                        {settingsItems.map(item => (
                            <li key={item.title} className="flex items-center justify-between p-3 cursor-pointer hover:bg-accent rounded-md transition-colors">
                                <div className="flex items-center gap-4">
                                    <item.icon className="text-muted-foreground" />
                                    <div>
                                        <p className="font-medium">{item.title}</p>
                                        <p className="text-sm text-muted-foreground">{item.description}</p>
                                    </div>
                                </div>
                                <ChevronRight className="text-muted-foreground" />
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="text-center text-muted-foreground text-xs pt-4">
                    <p>SonicFlow version 1.0.0</p>
                </div>
            </div>
        </div>
    );
}
