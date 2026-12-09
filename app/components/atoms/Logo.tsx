import Image from "next/image";

/** サービスのロゴ（アイコン＋サービス名） */
export const Logo = () => {
  return (
    <h1 className="flex h-8 items-center gap-1 text-title font-bold">
      <Image src="/icon/logo.svg" alt="" width={32} height={32} priority />
      ServiceName
    </h1>
  );
};
