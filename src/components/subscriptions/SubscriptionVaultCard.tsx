
import React, { useState } from 'react';
import { Lock, Unlock, Eye, EyeOff, ExternalLink, Copy, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from "@/components/ui/button"; // Assuming standard ui components exist
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SubscriptionVaultCardProps {
  subscription: {
    id: string;
    name: string;
    amount: number;
    billing_frequency: string;
    next_billing_date: string | Date;
    website_url?: string;
    cancellation_url?: string;
    encrypted_credentials?: string; // Mocked presence
    logo_url?: string;
  };
}

export const SubscriptionVaultCard: React.FC<SubscriptionVaultCardProps> = ({ subscription }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState<string | null>(null);

  const handleUnlock = () => {
    // Mock re-authentication
    const confirmed = window.confirm("Please verify your identity (Bio/PIN) to reveal credentials.");
    if (confirmed) {
      setIsUnlocked(true);
      // In a real app, this would fetch the decrypted password from the vault/backend
      setPassword("super_secret_password_123"); 
    }
  };

  const copyToClipboard = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      alert("Password copied to clipboard!");
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg border-l-4 border-l-primary">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
                {subscription.logo_url ? (
                    <img src={subscription.logo_url} alt={subscription.name} className="w-10 h-10 rounded-full" />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {subscription.name.substring(0, 2).toUpperCase()}
                    </div>
                )}
                <div>
                    <CardTitle className="text-xl">{subscription.name}</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground capitalize">
                        {subscription.billing_frequency} • due {format(new Date(subscription.next_billing_date), 'MMM dd')}
                    </CardDescription>
                </div>
            </div>
            <div className="text-right">
                <span className="text-lg font-bold">€{subscription.amount.toFixed(2)}</span>
            </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-2">
        {/* Vault Section */}
        <div className="bg-secondary/20 p-4 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold">
                    {isUnlocked ? <Unlock className="w-4 h-4 text-green-500" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
                    Secure Vault
                </div>
                {!isUnlocked && (
                    <Button variant="outline" size="sm" onClick={handleUnlock} className="h-8 text-xs">
                        Reveal Credentials
                    </Button>
                )}
            </div>

            {isUnlocked ? (
                <div className="space-y-2 animate-in fade-in zoom-in duration-300">
                    <div className="flex items-center justify-between bg-background p-2 rounded border">
                        <span className="text-sm text-muted-foreground">Username:</span>
                        <span className="text-sm font-mono select-all">user@example.com</span>
                    </div>
                    <div className="flex items-center justify-between bg-background p-2 rounded border">
                         <span className="text-sm text-muted-foreground">Password:</span>
                         <div className="flex items-center gap-2">
                             <span className="text-sm font-mono">
                                 {showPassword ? password : "••••••••••••"}
                             </span>
                             <button onClick={() => setShowPassword(!showPassword)} className="text-muted-foreground hover:text-foreground">
                                 {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                             </button>
                             <button onClick={copyToClipboard} className="text-muted-foreground hover:text-foreground" title="Copy">
                                 <Copy className="w-3 h-3" />
                             </button>
                         </div>
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-center py-2 text-xs text-muted-foreground">
                    <Lock className="w-3 h-3 mr-1" /> Credentials are encrypted
                </div>
            )}
        </div>
      </CardContent>

      <CardFooter className="flex justify-between border-t pt-4 bg-muted/20">
        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-destructive"
            onClick={() => subscription.cancellation_url && window.open(subscription.cancellation_url, '_blank')}
        >
             Cancel Subscription
        </Button>
        <Button variant="link" size="sm" className="text-xs"
             onClick={() => subscription.website_url && window.open(subscription.website_url, '_blank')}
        >
            Visit Site <ExternalLink className="w-3 h-3 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  );
};
