import Image from "next/image";

type IconButtonProps = {
  icon: string;
  label: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
};

const VARIANT_CLASS_NAMES = {
  primary: "bg-button-primary text-white",
  secondary: "border-2 border-button-secondary bg-white text-brand",
};

export const IconButton = ({
  icon,
  label,
  onClick,
  variant = "primary",
}: IconButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-10 w-[90px] shrink-0 flex-col items-center justify-center rounded text-minimum font-bold leading-none hover:opacity-80 ${VARIANT_CLASS_NAMES[variant]}`}
    >
      <Image src={icon} alt="" width={24} height={24} />
      {label}
    </button>
  );
};
