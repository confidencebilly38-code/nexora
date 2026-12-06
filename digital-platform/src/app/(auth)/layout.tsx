import Link from 'next/link';
import { Film, Sparkles } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Brand Sidebar */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-midnight via-deep-navy to-midnight p-12 flex-col justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-blue to-violet flex items-center justify-center">
            <Film className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-2xl font-bold gradient-text">NEXORA</span>
        </Link>
        <div className="text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4">
            Discover More.<br />
            <span className="gradient-text">Do More.</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Your gateway to entertainment, technology, AI and digital resources.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4" />
          <span>Built with Next.js 14, TypeScript & Tailwind</span>
        </div>
      </div>
      
      {/* Form Area */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}