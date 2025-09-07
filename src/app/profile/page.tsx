import CloudMain from '@/components/CloudMain';

export default function ProfilePage() {
  return (
    <CloudMain
      as="main"
      className="min-h-screen flex items-start justify-center"
      cloudColor="#ffffff"
      outsideBg="transparent"
      radius={40}
      border={26}
      baseFrequency={0.012}
      numOctaves={3}
      noiseSeed={2025}
      displacementScale={36}
      shadowOpacity={0.2}
      role="main"
    >
      <div className="w-full max-w-4xl mx-auto px-4 py-10 text-black">
        <h1 className="text-3xl font-bold">Profile Page</h1>
        <p className="mt-2 text-gray-700">Your avatar will appear here soon.</p>
      </div>
    </CloudMain>
  );
}
