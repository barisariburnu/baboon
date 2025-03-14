import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "../../ui/textarea";
import EmojiPickerComponent from "@/components/emoji-picker";
import { TeamType } from "@/types/team.type";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import useOrganizationId from "@/hooks/use-organization-id";
import { editTeamMutationFn } from "@/lib/team.api";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function EditTeamForm(props: {
  team?: TeamType;
  onClose: () => void;
}) {
  const { team, onClose } = props;

  const organizationId = useOrganizationId();

  const queryClient = useQueryClient();

  const [emoji, setEmoji] = useState("📊");

  const teamId = team?._id as string;

  const formSchema = z.object({
    name: z.string().trim().min(1, {
      message: "Takım adı gereklidir",
    }),
    description: z.string().trim(),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: editTeamMutationFn,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (team) {
      setEmoji(team.emoji);
      form.setValue("name", team.name);
      form.setValue("description", team.description);
    }
  }, [form, team]);

  const handleEmojiSelection = (emoji: string) => {
    setEmoji(emoji);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isPending) return;
    const payload = {
      teamId,
      organizationId,
      data: {
        name: values.name,
        description: values.description,
        emoji,
      },
    };
    mutate(payload, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({
          queryKey: ["singleTeam", teamId],
        });
        queryClient.invalidateQueries({
          queryKey: ["allteams", organizationId],
        });
        toast({
          title: "Başarılı",
          description: data.message,
          variant: "success",
        });
        setTimeout(() => {
          onClose();
        }, 100);
      },
      onError: (error) => {
        toast({
          title: "Hata",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  return (
    <div className="w-full h-auto max-w-full">
      <div className="h-full">
        <div className="mb-5 pb-2 border-b">
          <h1
            className="text-xl tracking-[-0.16px] dark:text-[#fcfdffef] font-semibold mb-1
           text-center sm:text-left"
          >
            Takım Düzenle
          </h1>
          <p className="text-muted-foreground text-sm leading-tight">
            Takım detaylarını güncelle
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Emoji Seç
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="font-normal size-[60px] !p-2 !shadow-none mt-2 items-center rounded-full "
                  >
                    <span className="text-4xl">{emoji}</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className=" !p-0">
                  <EmojiPickerComponent onSelectEmoji={handleEmojiSelection} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="mb-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Takım Adı
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="" className="!h-[48px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-4">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Takım Açıklaması
                      <span className="text-xs font-extralight ml-2">
                        (isteğe bağlı)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="Takım Açıklaması"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              disabled={isPending}
              className="flex place-self-end  h-[40px] text-white font-semibold"
              type="submit"
            >
              {isPending && <Loader2 className="animate-spin" />}
              Güncelle
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
