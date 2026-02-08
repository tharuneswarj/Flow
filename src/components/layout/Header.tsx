import Image from 'next/image';

export function Header() {
    return (
        <header className="absolute top-0 left-0 w-full z-10 p-6 pointer-events-none">
            <div className="flex items-center gap-3 select-none pointer-events-auto">
                {/* Logo Area */}
                <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center justify-center shadow-sm">
                    {/* Fallback visual if image fails or for cleaner look */}
                    <div className="w-6 h-6 rounded-full border-[3px] border-waves-blue/80" />
                </div>
                <div className="flex flex-col">
                    <h1 className="font-bold text-waves-dark tracking-tight leading-none text-lg">Waves <span className="font-light text-neutral-400">·</span> Flow</h1>
                    <span className="text-[10px] font-medium tracking-widest uppercase text-neutral-400">Computational Design</span>
                </div>
            </div>
        </header>
    );
}
