"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { createPlaylistFromMood } from "@/app/actions/playlist";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Music, Loader2, ListPlus } from "lucide-react";
import type { FormState } from "@/app/actions/playlist";

const initialState: FormState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
      Generate Playlist
    </Button>
  );
}

export default function AiPlaylistGenerator() {
  const [state, formAction] = useActionState(createPlaylistFromMood, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (!state.message) return;
    
    if (state.playlist && state.playlist.length > 0) {
      toast({
        title: "Success!",
        description: state.message,
      });
    } else {
       toast({
        title: "Uh oh!",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, toast]);

  return (
    <div className="container mx-auto max-w-md p-4 pt-20">
      <Card className="shadow-2xl shadow-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            AI Playlist Generator
          </CardTitle>
          <CardDescription>
            Tell us your mood, and we'll craft the perfect playlist for you.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent>
            <Input name="mood" placeholder="e.g., 'rainy day chill', 'upbeat workout'" required />
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      {state.playlist && state.playlist.length > 0 && (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>For a '{state.mood}' mood</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {state.playlist.map((songTitle, index) => (
                        <div key={index} className="flex items-center gap-3 border-b border-border/50 pb-2 last:border-0">
                            <Music className="h-5 w-5 text-muted-foreground" />
                            <p className="flex-1">{songTitle}</p>
                        </div>
                    ))}
                </div>
            </CardContent>
            <CardFooter>
                <Button variant="outline" className="w-full">
                    <ListPlus className="mr-2 h-4 w-4" />
                    Save to My Playlists
                </Button>
            </CardFooter>
        </Card>
      )}
    </div>
  );
}
