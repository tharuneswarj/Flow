import Image from 'next/image';

export function Header() {
    return (
        <header className="absolute top-0 left-0 w-full z-10 p-6 pointer-events-none">
            <div className="flex items-center gap-3 select-none pointer-events-auto">
                {/* Logo Area */}
                <div className="w-12 h-12 relative flex items-center justify-center">
                    <Image
                        src="/logo-v2.png"
                        alt="Waves Logo"
                        width={48}
                        height={48}
                        className="object-contain"
                        priority
                    />
                </div>
                <div className="flex flex-col justify-center">
                    <h1 className="font-bold text-waves-dark tracking-tight leading-none text-2xl">Flow</h1>
                    <span className="text-[10px] font-medium tracking-widest lowercase text-neutral-400">by waves company</span>
                </div>
            </div>
        </header>
    );
}
