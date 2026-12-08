import { IconButton } from "@/app/components/IconButton";

type EditButtonProps = {
  onClick?: () => void;
};

export const EditButton = ({ onClick }: EditButtonProps) => {
  return <IconButton icon="/icon/edit.svg" label="Edit" onClick={onClick} />;
};
