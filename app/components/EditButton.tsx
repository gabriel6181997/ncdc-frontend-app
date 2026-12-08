import Image from "next/image";

export const EditButton = () => {
  return (
    <button
      type="button"
      className="flex h-10 w-[90px] shrink-0 flex-col items-center justify-center rounded bg-button-primary text-[10px] font-bold leading-none text-white hover:opacity-80"
    >
      <Image src="/icon/edit.svg" alt="" width={24} height={24} />
      Edit
    </button>
  );
};
