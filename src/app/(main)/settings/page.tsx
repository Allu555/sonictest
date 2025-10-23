
"use client";

import { Bell, ChevronRight, Moon, Palette, Shield, Check, Cog } from 'lucide-react';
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

function hslToHex(h: number, s: number, l: number): string {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHsl(hex: string): string {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
        r = parseInt(hex[1] + hex[2], 16);
        g = parseInt(hex[3] + hex[4], 16);
        b = parseInt(hex[5] + hex[6], 16);
    }
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    let l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);
    return `${h} ${s}% ${l}%`;
}


export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [activeTheme, setActiveTheme] = useState('195 100% 75.1%');
    const [customColor, setCustomColor] = useState('#7DF9FF');

    useEffect(() => {
        setMounted(true);
        const storedTheme = localStorage.getItem('sonicflow-primary-color');
        if (storedTheme) {
            document.body.style.setProperty('--primary', storedTheme);
            setActiveTheme(storedTheme);
            const [h, s, l] = storedTheme.split(' ').map(parseFloat);
            setCustomColor(hslToHex(h,s,l));
        }
    }, []);

    const handleThemeChange = (hslColor: string) => {
        document.body.style.setProperty('--primary', hslColor);
        localStorage.setItem('sonicflow-primary-color', hslColor);
        setActiveTheme(hslColor);
    };

    const handleCustomColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const hexColor = event.target.value;
      setCustomColor(hexColor);
      const hslColor = hexToHsl(hexColor);
      handleThemeChange(hslColor);
    }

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
                        <div className="grid grid-cols-5 gap-4">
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
                             <div className="flex flex-col items-center gap-2">
                                <label
                                    htmlFor="custom-color-picker"
                                    className={cn(
                                        "h-12 w-12 rounded-full border-2 transition-all flex items-center justify-center cursor-pointer",
                                        !themes.some(t => t.hsl === activeTheme) ? 'border-primary ring-2 ring-primary' : 'border-transparent'
                                    )}
                                    style={{ background: 'conic-gradient(from 180deg at 50% 50%, #ff0000, #ff00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)' }}
                                    aria-label="Select custom color"
                                >
                                    {!themes.some(t => t.hsl === activeTheme) ? 
                                        <Check className="h-6 w-6 text-white mix-blend-difference" /> : 
                                        <Cog className="h-6 w-6 text-white mix-blend-difference" />
                                    }
                                </label>
                                <input id="custom-color-picker" type="color" value={customColor} onChange={handleCustomColorChange} className="absolute invisible" />
                                <p className="text-xs text-muted-foreground">Custom</p>
                            </div>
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
