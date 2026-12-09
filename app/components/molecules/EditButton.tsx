import { IconButton } from "@/app/components/atoms/IconButton";

type EditButtonProps = {
  disabled?: boolean;
  onClick?: () => void;
};

export const EditButton = ({ disabled = false, onClick }: EditButtonProps) => {
  return (
    <IconButton
      disabled={disabled}
      icon="/icon/edit.svg"
      label="Edit"
      onClick={onClick}
    />
  );
};
