import { z } from "zod";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CalendarIcon, Loader } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "../../ui/textarea";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { transformOptions } from "@/lib/helper";
import useOrganizationId from "@/hooks/use-organization-id";
import {
  IntensityEnum,
  TrainingTypeEnum,
  TrainingTypeEnumType,
  IntensityEnumType,
} from "@/constant";
import useGetTeamsInOrganizationQuery from "@/hooks/api/use-get-teams";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTrainingMutationFn } from "@/lib/training.api";
import { toast } from "@/hooks/use-toast";

export default function CreateTrainingForm(props: {
  teamId?: string;
  onClose: () => void;
}) {
  const { teamId, onClose } = props;
  const queryClient = useQueryClient();
  const organizationId = useOrganizationId();

  const { mutate, isPending } = useMutation({
    mutationFn: createTrainingMutationFn,
  });

  const { data, isLoading } = useGetTeamsInOrganizationQuery({
    organizationId,
    skip: !!teamId,
  });

  const teams = data?.teams || [];
  const teamOptions = teams?.map((team) => {
    return {
      label: (
        <div className="flex items-center gap-1">
          <span>{team.emoji || "⚽"}</span>
          <span>{team.name}</span>
        </div>
      ),
      value: team._id,
    };
  });

  const intensityList = Object.values(IntensityEnum);
  const trainingTypeList = Object.values(TrainingTypeEnum);

  const intensityOptions = transformOptions(intensityList);
  const trainingTypeOptions = transformOptions(trainingTypeList);

  const formSchema = z.object({
    title: z.string().trim().min(1, {
      message: "Başlık gerekli",
    }),
    description: z.string().trim().optional(),
    teamId: z.string().trim().min(1, {
      message: "Takım gerekli",
    }),
    trainingType: z.string().min(1, {
      message: "Antrenman tipi gerekli",
    }),
    intensity: z.string().optional(),
    location: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    equipment: z.string().trim().optional(),
    startDate: z.date({
      required_error: "Başlangıç tarihi gerekli",
    }),
    endDate: z.date({
      required_error: "Bitiş tarihi gerekli",
    }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      teamId: teamId ? teamId : "",
      trainingType: "TEKNİK",
      intensity: "ORTA",
      location: "",
      notes: "",
      equipment: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isPending) return;

    // Ekipmanları diziye dönüştür
    const equipmentArray = values.equipment
      ? values.equipment
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : undefined;

    const payload = {
      organizationId: organizationId,
      teamId: values.teamId,
      data: {
        title: values.title,
        description: values.description,
        trainingType: values.trainingType as TrainingTypeEnumType,
        intensity: values.intensity
          ? (values.intensity as IntensityEnumType)
          : undefined,
        location: values.location,
        notes: values.notes,
        equipment: equipmentArray,
        startDate: values.startDate.toISOString(),
        endDate: values.endDate.toISOString(),
      },
    };

    mutate(payload, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({
          queryKey: ["team-analytics", teamId],
        });
        queryClient.invalidateQueries({
          queryKey: ["all-trainings", teamId],
        });

        toast({
          title: "Başarılı",
          description: data.message,
          variant: "success",
        });
        onClose();
      },
      onError: (error) => {
        toast({
          title: "Hata",
          description:
            error.message || "Antrenman oluşturulurken bir hata oluştu",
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
            Antrenman Ekle
          </h1>
          <p className="text-muted-foreground text-sm leading-tight">
            Takımınız için yeni bir antrenman programı oluşturun
          </p>
        </div>
        <Form {...form}>
          <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Antrenman Başlığı
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Antrenman başlığı"
                        className="!h-[48px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* {Description} */}
            <div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Antrenman Açıklaması
                      <span className="text-xs font-extralight ml-2">
                        (isteğe bağlı)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={1}
                        placeholder="Antrenman Açıklaması"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {!teamId && (
              <div>
                <FormField
                  control={form.control}
                  name="teamId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                        Takım
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Takım seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isLoading && (
                            <div className="my-2">
                              <Loader className="w-4 h-4 place-self-center flex animate-spin" />
                            </div>
                          )}
                          <div className="w-full max-h-[200px] overflow-y-auto scrollbar">
                            {teamOptions?.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                                className="!capitalize cursor-pointer"
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </div>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div>
              <FormField
                control={form.control}
                name="trainingType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Antrenman Tipi
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Antrenman tipi seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoading && (
                          <div className="my-2">
                            <Loader className="w-4 h-4 place-self-center flex animate-spin" />
                          </div>
                        )}
                        <div className="w-full max-h-[200px] overflow-y-auto scrollbar">
                          {trainingTypeOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              className="!capitalize cursor-pointer"
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </div>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="intensity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Yoğunluk
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Yoğunluk seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoading && (
                          <div className="my-2">
                            <Loader className="w-4 h-4 place-self-center flex animate-spin" />
                          </div>
                        )}
                        <div className="w-full max-h-[200px] overflow-y-auto scrollbar">
                          {intensityOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              className="!capitalize cursor-pointer"
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </div>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Konum
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Antrenman konumu" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Başlangıç Tarihi
                    </FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP HH:mm")
                            ) : (
                              <span>Tarih seçin</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={
                            (date) =>
                              date <
                                new Date(new Date().setHours(0, 0, 0, 0)) || // Disable past dates
                              date > new Date("2100-12-31") //Prevent selection beyond a far future date
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Bitiş Tarihi
                    </FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full flex-1 pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP HH:mm")
                            ) : (
                              <span>Tarih seçin</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={
                            (date) =>
                              date <
                                new Date(new Date().setHours(0, 0, 0, 0)) || // Disable past dates
                              date > new Date("2100-12-31") //Prevent selection beyond a far future date
                          }
                          initialFocus
                          defaultMonth={new Date()}
                          fromMonth={new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="equipment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Ekipmanlar
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ekipmanları virgülle ayırarak girin"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-[#f1f7feb5] text-sm">
                      Notlar
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Antrenman hakkında notlar"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                disabled={isPending}
                className="flex place-self-end  h-[40px] text-white font-semibold"
                type="submit"
              >
                {isPending && <Loader className="animate-spin" />}
                Antrenman Oluştur
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
