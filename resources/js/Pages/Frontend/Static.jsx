import StoreLayout from '../../Layouts/StoreLayout';

const CONTENT = {
    about: { title: 'আমাদের সম্পর্কে', body: 'AHBORON বাংলাদেশের প্রিমিয়াম ফ্যাশন ও লাইফস্টাইল ব্র্যান্ড। এই পাতার বিবরণ অ্যাডমিন প্যানেল থেকে সম্পাদনা করা হবে।' },
    contact: { title: 'যোগাযোগ', body: 'যোগাযোগের তথ্য (ফোন, হোয়াটসঅ্যাপ, ইমেইল) অ্যাডমিন সেটিংস থেকে যুক্ত করা হবে।' },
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
