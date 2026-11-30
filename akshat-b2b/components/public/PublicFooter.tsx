import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { OFFICIAL_PHONE_DISPLAY, telLink } from '@/lib/whatsapp';

/** Shared public-site footer. */
export function PublicFooter() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3 md:px-6">
        <div>
          <img src="/brand/logo2.png" alt="Akshat Fertilizers" className="mb-3 h-12 w-auto brightness-0 invert" />
          <p className="text-sm">Akshat Fertilizers &amp; Chemicals Industries Ltd. — crop nutrition for healthy fields and higher yields.</p>
        </div>
        <div>
          <p className="mb-2 font-black text-white">Contact</p>
          <p className="text-sm"><a href={telLink()} className="hover:text-white">{OFFICIAL_PHONE_DISPLAY}</a></p>
          <p className="text-sm"><a href="mailto:akshatfertilizers@gmail.com" className="hover:text-white">akshatfertilizers@gmail.com</a></p>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 font-black text-white"><ShieldCheck className="h-4 w-4" /> Customers</p>
          <p className="text-sm"><Link href="/login" className="hover:text-white">Login</Link></p>
          <p className="text-sm"><Link href="/register?type=dealer" className="hover:text-white">Become a dealer</Link> · <Link href="/register?type=farmer" className="hover:text-white">Farmer registration</Link></p>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-xs">© {new Date().getFullYear()} Akshat Fertilizers &amp; Chemicals Industries Ltd.</div>
    </footer>
  );
}
