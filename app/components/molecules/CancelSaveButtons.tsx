import { IconButton } from "@/app/components/atoms/IconButton";

type CancelSaveButtonsProps = {
  isSaveDisabled?: boolean;
  onCancel: () => void;
  onSave: () => void;
};

/** 編集中に並べる Cancel / Save ボタン（[A03] 03. ボタン同士の間隔 10px） */
export const CancelSaveButtons = ({
  isSaveDisabled = false,
  onCancel,
  onSave,
}: CancelSaveButtonsProps) => {
  return (
    <div className="flex shrink-0 gap-2.5">
      <IconButton
        icon="/icon/cancel.svg"
        label="Cancel"
        onClick={onCancel}
        size="small"
        variant="normal"
      />
      <IconButton
        disabled={isSaveDisabled}
        icon="/icon/save.svg"
        label="Save"
        onClick={onSave}
        size="small"
      />
    </div>
  );
};
