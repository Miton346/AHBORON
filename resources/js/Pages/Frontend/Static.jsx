import StoreLayout from '../../Layouts/StoreLayout';

const CONTENT = {
    about: { title: 'About Us', body: 'AHBORON is a premium fashion and lifestyle brand from Bangladesh. This page content will be editable from the admin panel.' },
    contact: { title: 'Contact Us', body: 'Contact details (phone, WhatsApp, email) will be added from the admin settings.' },
};

export default function Static({ page }) {
    const c = CONTENT[page] ?? CONTENT.about;

    return (
        <StoreLayout>
            <div className="mx-auto max-w-2xl px-4 py-20 text-center">
                <h1 className="font-serif text-3xl text-brown">{c.title}</h1>
                <p className="mt-6 leading-8 text-brown-soft">{c.body}</p>
            </div>
        </StoreLayout>
    );
}
