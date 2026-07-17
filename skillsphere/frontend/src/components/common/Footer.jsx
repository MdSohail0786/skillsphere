import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">SS</span>
              </div>
              <span className="gradient-text">SkillSphere</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Intelligent hyperlocal freelance ecosystem connecting talent with opportunity.
            </p>
            <div className="flex gap-3 mt-4">
              {[Github, Twitter, Linkedin, Mail].map((Icon, i) => (
                <a key={i} href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {[
            { title: 'For Freelancers', links: [['Browse Jobs', '/jobs'], ['Create Gig', '/dashboard/freelancer/gigs/new'], ['Earnings', '/dashboard/freelancer/earnings']] },
            { title: 'For Clients', links: [['Post a Job', '/dashboard/client/jobs/new'], ['Find Freelancers', '/freelancers'], ['Browse Gigs', '/gigs']] },
            { title: 'Company', links: [['About Us', '/about'], ['Contact', '/contact'], ['Privacy Policy', '/privacy'], ['Terms of Service', '/terms']] },
          ].map(({ title, links }) => (
            <div key={title}>
              <h4 className="font-semibold mb-3">{title}</h4>
              <ul className="space-y-2">
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link to={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} SkillSphere. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Made with ❤️ for the freelance community
          </p>
        </div>
      </div>
    </footer>
  );
}
