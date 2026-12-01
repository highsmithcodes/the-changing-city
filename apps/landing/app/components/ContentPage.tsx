
import Link from "next/link";
import type { ReactNode } from "react";

type ContentPageProps = {
    title: string;
    description: string;
    children: ReactNode;
};

export default function ContentPage({
    title,
    description,
    children,
}: ContentPageProps) {
    return (
        <main className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
            <div className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 sm:px-10">
                <header className="flex h-20 items-center border-b border-zinc-200 dark:border-zinc-800">
                    <Link href="/" className="text-lg font-semibold tracking-tight">
                        TheChangingCity
                    </Link>
                </header>

                <article className="flex-1 py-16 sm:py-20">
                    <div className="mb-12 border-b border-zinc-200 pb-8 dark:border-zinc-800">
                        <Link
                            href="/"
                            className="text-sm text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50"
                        >
                            ← Back to home
                        </Link>

                        <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">
                            {title}
                        </h1>

                        <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
                            {description}
                        </p>
                    </div>

                    <div className="space-y-10 text-sm leading-7 text-zinc-600 dark:text-zinc-400 [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-zinc-950 dark:[&_h2]:text-zinc-50 [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-zinc-950 dark:[&_a]:hover:text-zinc-50 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
                        {children}
                    </div>
                </article>

                <footer className="border-t border-zinc-200 py-8 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    © {new Date().getFullYear()} TheChangingCity
                </footer>
            </div>
        </main>
    );
}
