import { Dialog, DialogContent } from "@/components/ui/dialog";
import useCreateOrganizationDialog from "@/hooks/use-create-organization-dialog";
import CreateOrganizationForm from "./create-organization-form";

const CreateOrganizationDialog = () => {
  const { open, onClose } = useCreateOrganizationDialog();

  return (
    <Dialog modal={true} open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-5xl !p-0 overflow-hidden border-0">
        <CreateOrganizationForm onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
};

export default CreateOrganizationDialog;
