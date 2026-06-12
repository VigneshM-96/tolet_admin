import { Component, type ReactNode } from "react";
interface ErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

export default class ErrorBoundary extends Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(_: Error) {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: any) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <section className="bg-white dark:bg-black h-screen flex justify-center items-center text-center">
                    <div>
                        <h1 className="mb-4 text-7xl tracking-tight font-extrabold lg:text-9xl text-primary-600 dark:text-primary-300">
                            500
                        </h1>
                        <p className="mb-4 text-3xl tracking-tight font-bold text-black md:text-4xl dark:text-white">
                            Internal Server Error
                        </p>
                        <p className="mb-4 text-lg font-light text-gray-500 dark:text-gray-400">
                            Sorry, we can't find that page. 
                        </p>
                        <a
                            href="/"
                            className="inline-flex text-white bg-primary hover:bg-primary-300 focus:ring-4 focus:outline-none focus:ring-primary-500 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:focus:ring-primary-900 my-4"
                        >
                            Back to Homepage
                        </a>
                    </div>
                </section>
            );
        }

        return this.props.children;
    }
}
