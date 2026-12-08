import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#eef3f9] p-6">
          <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-lg p-6 text-center space-y-4">
            <h2 className="text-xl font-bold text-red-600">দুঃখিত, একটি সমস্যা হয়েছে</h2>
            <p className="text-sm text-slate-600">
              পেইজটি লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পেইজটি রিলোড করুন।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0052b4] text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              পুনরায় লোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
