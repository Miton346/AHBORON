import { Link } from '@inertiajs/react';

const VARIANTS = {
    primary: 'btn-primary',
    gold: 'btn-gold',
    outline: 'btn-outline',
    ghost: 'btn-ghost',
};

/** Premium button. Pass href for a link; otherwise renders a native button. */
export default function Button({ variant = 'primary', href, className = '', icon, children, ...props }) {
    const cls = `${VARIANTS[variant] ?? VARIANTS.primary} ${className}`.trim();
    const content = (
        <>
            {icon}
            <span>{children}</span>
        </>
    );

    if (href) {
        return <Link href={href} className={cls} {...props}>{content}</Link>;
    }

    return <button type="button" className={cls} {...props}>{content}</button>;
}
