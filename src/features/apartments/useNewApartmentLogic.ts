import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { createApartment } from "@/local/apartments";
import { useAppSelector } from "@/store/hooks";
import type { ApartmentIcon, StartFrom } from "./lib";

export function useNewApartmentLogic(open: boolean, initialStart: StartFrom, close: () => void) {
  const navigate = useNavigate();
  const userId = useAppSelector((s) => s.auth.claims?.sub ?? null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<ApartmentIcon>("house");
  const [roomHeight, setRoomHeight] = useState(2.5);
  const [saveTo, setSaveToState] = useState<"device" | "sync">("device");
  const [start, setStart] = useState<StartFrom>(initialStart);

  useEffect(() => {
    if (!open) return;
    setName("");
    setIcon("house");
    setRoomHeight(2.5);
    setSaveToState(userId ? "sync" : "device");
    setStart(initialStart);
  }, [open, initialStart, userId]);

  const mutation = useMutation({
    mutationFn: () =>
      createApartment({
        name: name.trim(),
        icon,
        roomHeight,
        syncEnabled: saveTo === "sync" && userId !== null,
        ownerId: userId,
      }),
    onSuccess: (apartment) => {
      close();
      void navigate({
        to: "/apartments/$apartmentId/layout",
        params: { apartmentId: apartment.id },
        search: start === "blank" ? {} : { start },
      });
    },
  });

  const canSubmit = name.trim().length > 0;
  const create = () => canSubmit && mutation.mutate();

  return {
    name,
    setName,
    icon,
    setIcon,
    roomHeight,
    setRoomHeight,
    saveTo,
    // Choosing Sync while signed out leads to sign-in rather than silently staying local.
    setSaveTo: (value: "device" | "sync") =>
      value === "sync" && !userId ? void navigate({ to: "/welcome" }) : setSaveToState(value),
    start,
    setStart,
    signedIn: userId !== null,
    canSubmit,
    create,
    submit: (e: FormEvent) => {
      e.preventDefault();
      create();
    },
    pending: mutation.isPending,
  };
}
