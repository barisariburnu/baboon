import { Dialog, DialogContent } from "@/components/ui/dialog";
import CreateTeamForm from "./create-team-form";
import useCreateTeamDialog from "@/hooks/use-create-team-dialog";

const CreateTeamDialog = () => {
  const { open, onClose } = useCreateTeamDialog();
  return (
    <div>
      <Dialog modal={true} open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-lg border-0">
          <CreateTeamForm {...{ onClose }} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateTeamDialog;
