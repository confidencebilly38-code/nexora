import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Film, Smartphone, Monitor, Wrench, Brain, Github, Gamepad2, Globe,
  ArrowRight, Sparkles, TrendingUp, Star, Zap
} from 'lucide-react';
import { MAIN_CATEGORIES } from '@/lib/utils/constants';

export default function HomePage() {
  const categories = MAIN_CATEGORIES;

  const features = [
    {
      icon: Sparkles,
      title: 'Unified Discovery',
      description: 'Search across all categories - dramas, apps, tools, AI, GitHub, games, and more - from one place.',
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Built on Next.js 14 with edge caching, optimized images, and streaming for instant loads.',
    },
    {
      icon: TrendingUp,
      title: 'Personalized',
      description: 'Your library, watch history, favorites, and recommendations - all synced across devices.',
    },
    {
      icon: Star,
      title: 'Premium Quality',
      description: 'Curated content with verified downloads, malware scanning, and editorial reviews.',
    },
  ];

  const stats = [
    { label: 'Categories', value: '8+' },
    { label: 'Content Types', value: '100+' },
    { label: 'Active Users', value: '10K+' },
    { label: 'Daily Discoveries', value: '50K+' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-midnight via-deep-navy to-midnight">
      {/* Hero Section */}
      <section className="relative overflow-hidden section pt-20 lg:pt-32">
        <div className="container-nexora">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 animate-fade-in">
              <span className="mr-2">🚀</span>
              Welcome to NEXORA v1.0
            </Badge>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
              Discover More.<br />
              <span className="gradient-text">Do More.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Your gateway to entertainment, technology, AI and digital resources.
              Stream dramas, download apps, use tools, explore AI, discover GitHub projects, play games, and find useful websites - all in one place.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="group gap-2" asChild>
                <Link href="/drama">
                  <span>Explore AI Drama</span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="gap-2" asChild>
                <Link href="/tools">
                  <span>Try Online Tools</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Floating decorative elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-10 w-72 h-72 bg-electric-blue/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-10 w-72 h-72 bg-violet/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Stats Bar */}
      <section className="section border-y border-border/50">
        <div className="container-nexora">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={stat.label} className="text-center animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="font-display text-4xl sm:text-5xl font-bold gradient-text mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container-nexora">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need in One Platform
            </h2>
            <p className="text-muted-foreground text-lg">
              Eight powerful categories, unified search, and a personal library that travels with you.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={feature.title} className="card-hover card-gradient animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="section">
        <div className="container-nexora">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">Explore Categories</h2>
              <p className="text-muted-foreground mt-1">Dive into any category to start discovering</p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/categories">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={category.slug}
                href={`/${category.slug}`}
                className="card-hover card-gradient group p-6 flex flex-col h-full"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <category.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-2">{category.name}</h3>
                <p className="text-muted-foreground text-sm flex-1">{category.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-primary">
                    Explore
                    <ArrowRight className="inline ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {Math.floor(Math.random() * 500) + 100}+
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section">
        <div className="container-nexora">
          <Card className="card-gradient max-w-3xl mx-auto text-center p-10 sm:p-16">
            <CardContent>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-electric-blue to-violet flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
                Ready to Discover More?
              </h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
                Join thousands of users exploring the best in entertainment, technology, and digital resources. Free to start, no credit card required.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" className="w-full sm:w-auto gap-2" asChild>
                  <Link href="/register">
                    <span>Get Started Free</span>
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
                  <Link href="/drama">Browse AI Drama</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12">
        <div className="container-nexora">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <h3 className="font-display text-xl font-bold gradient-text mb-4">NEXORA</h3>
              <p className="text-muted-foreground max-w-sm">
                Discover More. Do More. Your gateway to entertainment, technology, AI and digital resources.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Categories</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {categories.slice(0, 4).map((cat) => (
                  <li key={cat.slug}><Link href={`/${cat.slug}`} className="hover:text-primary transition-colors">{cat.name}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">More</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {categories.slice(4).map((cat) => (
                  <li key={cat.slug}><Link href={`/${cat.slug}`} className="hover:text-primary transition-colors">{cat.name}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">© 2024 NEXORA. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms</Link>
              <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy</Link>
              <Link href="/cookies" className="text-sm text-muted-foreground hover:text-primary transition-colors">Cookies</Link>
              <a href="https://github.com/confidencebilly38-code/nexora" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="GitHub">
                <Github className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}