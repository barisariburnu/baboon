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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "../../ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Loader } from "lucide-react";
import { createTeamMutationFn } from "@/lib/team.api";
import { useState } from "react";
import useOrganizationId from "@/hooks/use-organization-id";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import EmojiPickerComponent from "@/components/emoji-picker";
import { useNavigate } from "react-router-dom";

export default function CreateTeamForm({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const organizationId = useOrganizationId();

  const [emoji, setEmoji] = useState("📊");

  const { mutate, isPending } = useMutation({
    mutationFn: createTeamMutationFn,
  });

  const formSchema = z.object({
    name: z.string().trim().min(1, {
      message: "Takım adı gereklidir",
    }),
    description: z.string().trim(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const handleEmojiSelection = (emoji: string) => {
    setEmoji(emoji);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isPending) return;

    const payload = {
      organizationId,
      data: {
        emoji: emoji,
        ...values,
      },
    };

    mutate(payload, {
      onSuccess: (data) => {
        const team = data.team;
        queryClient.invalidateQueries({
          queryKey: ["allteams", organizationId],
        });

        toast({
          title: "Başarılı",
          description: "Takım başarıyla oluşturuldu",
          variant: "success",
        });
        navigate(`/organization/${organizationId}/team/${team._id}`);
        setTimeout(() => {
          onClose();
        }, 500);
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
            Takım Oluştur
          </h1>
          <p className="text-muted-foreground text-sm leading-tight">
            Takımları organize edin ve oyuncuları, rehberleri ve takım işbirliği
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Emoji seç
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
                      <Input
                        placeholder="Takım adını girin"
                        className="!h-[48px]"
                        {...field}
                      />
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
                      Açıklama
                      <span className="text-xs font-extralight ml-2">
                        (isteğe bağlı)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="Takım hakkında kısa bir açıklama girin"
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
              {isPending && <Loader className="animate-spin" />}
              Oluştur
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
