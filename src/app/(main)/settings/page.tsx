
"use client";

import { Bell, ChevronRight, Moon, Palette, Shield, Check } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const settingsItems = [
    { icon: Bell, title: 'Notifications', description: 'Manage push notifications' },
    { icon: Shield, title: 'Privacy', description: 'Control your data and privacy settings' },
];

const themes = [
    { name: 'Default', color: 'hsl(195, 100%, 75.1%)', hsl: '195 100% 75.1%' },
    { name: 'Neon', color: 'hsl(327, 90%, 54%)', hsl: '327 90% 54%' },
    { name: 'Mint', color: 'hsl(158, 82%, 57%)', hsl: '158 82% 57%' },
    { name: 'Golden', color: 'hsl(45, 100%, 51%)', hsl: '45 100% 51%' },
];


export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [activeTheme, setActiveTheme] = useState('195 100% 75.1%');

    useEffect(() => {
        setMounted(true);
        const storedTheme = localStorage.getItem('sonicflow-primary-color');
        if (storedTheme) {
            document.body.style.setProperty('--primary', storedTheme);
            setActiveTheme(storedTheme);
        }
    }, []);

    const handleThemeChange = (hslColor: string) => {
        document.body.style.setProperty('--primary', hslColor);
        localStorage.setItem('sonicflow-primary-color', hslColor);
        setActiveTheme(hslColor);
    };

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

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-4 text-lg">
                            <Palette className="text-muted-foreground" />
                            Appearance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">Customize the look and feel</p>
                        <div className="grid grid-cols-4 gap-4">
                            {themes.map((themeOption) => (
                                <div key={themeOption.name} className="flex flex-col items-center gap-2">
                                    <button
                                        onClick={() => handleThemeChange(themeOption.hsl)}
                                        className={cn(
                                            "h-12 w-12 rounded-full border-2 transition-all",
                                            activeTheme === themeOption.hsl ? 'border-primary ring-2 ring-primary' : 'border-transparent'
                                        )}
                                        style={{ backgroundColor: themeOption.color }}
                                        aria-label={`Select ${themeOption.name} theme`}
                                    >
                                     {activeTheme === themeOption.hsl && <Check className="h-6 w-6 text-primary-foreground mx-auto" />}
                                    </button>
                                    <p className="text-xs text-muted-foreground">{themeOption.name}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                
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
