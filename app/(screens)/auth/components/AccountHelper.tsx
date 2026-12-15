import Link from "next/link";
import { usePathname } from "next/navigation";

export const AccountHelper = () => {
  const pathname = usePathname();
  const isRegisterPage = pathname?.includes("/auth/register");

  const linkText = isRegisterPage ? "Login here" : "Continue without an account";
  const descriptionText = isRegisterPage
    ? "Already have an account?"
    : "The public app does not need an account.";

  return (
    <span className="text-grey-300 text-sm mx-auto w-full">
      {descriptionText}{" "}
      <Link
        href={isRegisterPage ? "/auth/login" : "/learn"}
        className="underline text-grey-200/80 hover:no-underline hover:text-blue-300 transition-colors duration-200 font-semibold py-2"
      >
        {linkText}
      </Link>
    </span>
  );
};
