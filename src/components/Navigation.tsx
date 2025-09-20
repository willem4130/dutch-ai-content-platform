"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, Sparkles, FileCode2, Library, Target, Calendar, CheckSquare } from "lucide-react"

const navigation = [
  {
    name: "Home",
    href: "/",
    icon: Home,
    description: "Dashboard overzicht"
  },
  {
    name: "Content Generator",
    href: "/generate",
    icon: Sparkles,
    description: "Genereer AI content"
  },
  {
    name: "Content Bibliotheek",
    href: "/content",
    icon: Library,
    description: "Beheer uw gegenereerde content"
  },
  {
    name: "Campagnes",
    href: "/campaigns",
    icon: Target,
    description: "Marketingcampagnes & planning"
  },
  {
    name: "Planning",
    href: "/schedule",
    icon: Calendar,
    description: "Content planning & scheduling"
  },
  {
    name: "Goedkeuringen",
    href: "/approvals",
    icon: CheckSquare,
    description: "Content review & approvals"
  },
  {
    name: "AI Prompts",
    href: "/prompts",
    icon: FileCode2,
    description: "Systeem prompts & instructies"
  }
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="bg-background border-b">
      <div className="container mx-auto px-ds-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="font-heading text-xl font-semibold text-primary">
                Goeduitje Content Platform
              </span>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                      title={item.description}
                    >
                      <Icon className="h-4 w-4" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Main menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="md:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}