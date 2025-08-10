import Link from "next/link";
import { buttonVariants } from "./ui/button";
import { CommandIcon, HeartIcon, TriangleIcon } from "lucide-react";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t w-full h-16">
      <div className="container flex items-center sm:justify-between justify-center sm:gap-0 gap-4 h-full text-muted-foreground text-sm flex-wrap sm:py-0 py-3 max-sm:px-4">
        <div className="flex items-center gap-3">
          <Image 
            src="/only logo@4x.png" 
            alt="Logo" 
            width={20} 
            height={20} 
            className="sm:block hidden w-5 h-5 object-contain" 
          />
         <p className="text-center">
  Phát triển bởi{" "}
  <Link
    className="px-1 underline underline-offset-2"
    href="https://github.com/HCMUTE-RTIC"
  >
    HCMUTE-RTIC
  </Link>
  . Theo dõi các dự án của chúng tôi{" "}
  <Link
    className="px-1 underline underline-offset-2"
    href="https://github.com/HCMUTE-RTIC"
  >
    GitHub
  </Link>
  . Theo dõi chúng tôi tại{" "}
  <Link
    className="px-1 underline underline-offset-2"
    href="https://www.facebook.com/hcmute.rtic"
  >
    Facebook
  </Link>
  .
</p>

        </div>

        <div className="gap-4 items-center hidden md:flex">
          <FooterButtons />
        </div>
      </div>
    </footer>
  );
}

export function FooterButtons() {
  return (
    <>
    
      
    </>
  );
}
