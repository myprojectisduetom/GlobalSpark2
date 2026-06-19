'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Zap, Cpu, Activity, Sparkles, Brain, Globe, Settings,
  ArrowRight, ShieldCheck, MailOpen, Terminal, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

export default function LandingPage() {
  const features = [
    {
      icon: MailOpen,
      title: "Multi-Channel Ingestion",
      desc: "Automatically monitors inputs from sales emails, WhatsApp business accounts, Slack operations threads, and web live chat widgets.",
      color: "text-blue-500",
      bg: "bg-blue-500/10 border-blue-500/20"
    },
    {
      icon: Brain,
      title: "Intelligent Logistics NER",
      desc: "Specialised logistics parsing engine extracts commodity details, HS codes, package quantities, weight metrics, dimensions, ready dates, and sender contact info.",
      color: "text-accent-cyan",
      bg: "bg-cyan-500/10 border-cyan-500/20"
    },
    {
      icon: Activity,
      title: "Code & Unit Normalisation",
      desc: "Resolves fuzzy city name snippets into standard UNLOCODE ports, formats dimension units (cm/in), translates container sizes, and matches standard Incoterms® 2020.",
      color: "text-green-500",
      bg: "bg-green-500/10 border-green-500/20"
    },
    {
      icon: Sparkles,
      title: "Hot-Swappable AI Models",
      desc: "Switch API keys and models on the fly (Groq Llama 3, NVIDIA NIM, OpenAI, Anthropic, Gemini, local Ollama) right from the dashboard to optimize accuracy vs cost.",
      color: "text-accent-violet",
      bg: "bg-violet-500/10 border-violet-500/20"
    }
  ];

  const stats = [
    { value: "8", label: "Preloaded Samples" },
    { value: "7", label: "Supported Providers" },
    { value: "20+", label: "Extracted Fields" },
    { value: "<2.0s", label: "Average Latency" }
  ];

  return (
    <div className="flex-grow flex flex-col justify-start relative w-full overflow-hidden dark:bg-navy-900 grid-bg pt-12">
      {/* 🌌 Hero Section */}
      <section className="mx-auto max-w-5xl px-4 text-center space-y-6 z-10 text-text-primary">
        {/* Softlink Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-softlink-blue/10 border border-softlink-blue/20 dark:bg-accent-blue/10 dark:border-accent-blue/20 text-xs font-semibold text-softlink-blue dark:text-accent-cyan mx-auto">
          <Sparkles className="h-4 w-4 animate-pulse" />
          <span>Product Showcase for LogiSPARK Evaluation</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.15]">
          Transform Unstructured Cargo Emails Into{' '}
          <span className="bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-violet bg-clip-text text-transparent dark:text-gradient">
            Structured Quotes
          </span>
        </h1>
        
        <p className="text-sm sm:text-base text-text-secondary max-w-2xl mx-auto leading-relaxed">
          LogiQuote AI reads messy, conversational shipping queries across Email, WhatsApp, and Slack, extracts 20+ logistics variables, and auto-fills a draft quotation form in your Logi-Sys ERP instantly.
        </p>

        {/* CTAs */}
        <div className="flex items-center justify-center gap-3 pt-3">
          <Button asChild className="bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-violet text-white font-bold h-11 px-6 shadow-lg shadow-accent-cyan/10 hover:opacity-95 transition-all">
            <Link href="/demo" className="flex items-center gap-1">
              Launch Live Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="glass glass-border glass-hover border-glass text-xs font-bold h-11 px-6">
            <Link href="/settings">
              Configure AI Providers
            </Link>
          </Button>
        </div>
      </section>

      {/* 📊 Stats Counter Strip */}
      <section className="mx-auto max-w-5xl px-4 w-full mt-16 z-10 text-text-primary">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl border border-glass glass bg-glass/10 backdrop-blur-md">
          {stats.map((s, idx) => (
            <div key={idx} className="flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold text-accent-cyan bg-gradient-to-r from-accent-blue to-accent-cyan bg-clip-text text-transparent dark:text-gradient">
                {s.value}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary mt-1">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 🧩 Bento Grid Features */}
      <section className="mx-auto max-w-5xl px-4 w-full mt-16 z-10 text-text-primary text-left">
        <div className="mb-8 text-center md:text-left">
          <h2 className="text-xl font-bold tracking-tight">Key Technological Pillars</h2>
          <p className="text-xs text-text-secondary mt-1">AI-powered workflow streamlining the freight forwarding sales process.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f, idx) => {
            const FeatIcon = f.icon;
            return (
              <div 
                key={idx} 
                className={cn(
                  "p-5 rounded-2xl border transition-all duration-300 glass glass-hover relative overflow-hidden text-left flex flex-col gap-3 group",
                  f.bg.split(' ')[1] // Extract border class for custom styles
                )}
              >
                <div className={cn("p-2 rounded-lg bg-glass w-fit border border-glass", f.color)}>
                  <FeatIcon className="h-5 w-5" />
                </div>
                <h3 className="font-extrabold text-sm text-text-primary group-hover:text-accent-cyan transition-colors">
                  {f.title}
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 🎓 Softlink / Logi-Sys CRM Alignment */}
      <section className="mx-auto max-w-5xl px-4 w-full mt-16 mb-16 z-10 text-text-primary text-left">
        <div className="p-6 rounded-2xl border border-glass glass bg-glass/25 backdrop-blur-md flex flex-col md:flex-row gap-6 items-center">
          <div className="p-4 rounded-xl bg-gradient-to-br from-accent-blue to-accent-cyan border border-accent-cyan/20 text-white shrink-0 shadow-inner flex flex-col items-center justify-center gap-1.5 w-full md:w-32 h-32">
            <span className="text-4xl">🚀</span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-200">LogiSPARK</span>
          </div>
          
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-text-primary flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Strategic Precursor to Logi-Sys CRM Module
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              This pipeline is engineered as an intelligent precursor to Softlink Global\'s flagship <strong>Logi-Sys CRM and Quotation modules</strong>. By automating the manual ingestion and Named Entity Recognition of freight details, it addresses the unscalable bottleneck of manual CRM data-entry. It demonstrates strategic alignment with Softlink\'s deployment of BoxyAI by transforming unstructured text queries into clean database payloads.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge className="bg-glass text-text-secondary hover:bg-glass border border-glass text-[10px] font-bold">BoxyAI Inspiration</Badge>
              <Badge className="bg-glass text-text-secondary hover:bg-glass border border-glass text-[10px] font-bold">LogiLENSE Concept</Badge>
              <Badge className="bg-glass text-text-secondary hover:bg-glass border border-glass text-[10px] font-bold">ERP CRM Integration</Badge>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
