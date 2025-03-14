import { Edit, Edit3 } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import EditTeamForm from "./edit-team-form";
import { TeamType } from "@/types/team.type";
import { useState } from "react";

const EditTeamDialog = (props: { team?: TeamType }) => {
  const [isOpen, setIsOpen] = useState(false);

  const onClose = () => {
    setIsOpen(false);
  };
  return (
    <div>
      <Dialog modal={true} open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger className="mt-1.5" asChild>
          <button>
            <Edit3 className="w-5 h-5" />
          </button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg border-0">
          <EditTeamForm team={props.team} onClose={onClose} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EditTeamDialog;
