import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "../ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Loader } from "lucide-react";
import { PROTECTED_ROUTES } from "@/routes/common/routePaths";
import { createOrganizationMutationFn } from "@/lib/organization.api";

export default function CreateOrganizationForm({
  onClose,
}: {
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: createOrganizationMutationFn,
  });

  const formSchema = z.object({
    name: z.string().trim().min(2, {
      message: "Organizasyon adı en az 2 karakter olmalıdır",
    }),
    address: z.string().trim().optional(),
    contactInfo: z.string().trim().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      address: "",
      contactInfo: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isPending) return;
    mutate(values, {
      onSuccess: (data) => {
        queryClient.resetQueries({ queryKey: ["userOrganizations"] });

        const organization = data.organization;
        onClose();
        toast({
          title: "Başarılı",
          description: "Organizasyon başarıyla oluşturuldu",
          variant: "success",
        });
        navigate(
          PROTECTED_ROUTES.ORGANIZATION.replace(
            ":organizationId",
            organization._id
          )
        );
      },
      onError: (error) => {
        toast({
          title: "Hata",
          description:
            error instanceof Error
              ? error.message
              : "Organizasyon oluşturma başarısız oldu",
          variant: "destructive",
        });
      },
    });
  };

  return (
    <main className="w-full flex flex-row min-h-[590px] h-auto max-w-full">
      <div className="h-full px-10 py-10 flex-1">
        <div className="mb-5">
          <h1
            className="text-2xl tracking-[-0.16px] dark:text-[#fcfdffef] font-semibold mb-1.5
           text-center sm:text-left"
          >
            Yeni Organizasyon Oluştur
          </h1>
          <p className="text-muted-foreground text-lg leading-tight">
            Futbol akademinizi yönetmek için yeni bir organizasyon oluşturun.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mb-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Organizasyon adı
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Futbol Akademisi"
                        className="!h-[48px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Bu, akademinizin, takımınızın veya organizasyonunuzun
                      adıdır.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-4">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Adres
                      <span className="text-xs font-extralight ml-2">
                        İsteğe bağlı
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Organizasyonunuzun adresini girin"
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
                name="contactInfo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      İletişim Bilgileri
                      <span className="text-xs font-extralight ml-2">
                        İsteğe bağlı
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Telefon, e-posta veya diğer iletişim bilgileri"
                        className="!h-[48px]"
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
              className="w-full h-[40px] text-white font-semibold"
              type="submit"
            >
              {isPending && <Loader className="mr-2 h-4 w-4 animate-spin" />}
              Organizasyon Oluştur
            </Button>
          </form>
        </Form>
      </div>
      <div
        className="relative flex-1 shrink-0 hidden bg-muted md:block
      bg-[url('/images/soccer-academy.jpg')] bg-cover bg-center h-full
      "
      />
    </main>
  );
}
