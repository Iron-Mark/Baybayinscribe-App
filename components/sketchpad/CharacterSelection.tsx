import React, { useState, useRef } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../ui/drawer";
import { useSketchpad } from "@/app/contexts/SketchpadContext";
import { baybayinCharacters } from "@/constants";
import baybayify from "@/lib/baybayify";

type CharacterSelectionItemProps = {
  label: string | string[];
  character: string;
  onClick?: () => void;
  arrow?: boolean;
  bgClassName?: string; // new: custom bg class
  hoverBgClassName?: string; // new: custom hover bg/scale classes
} & React.HTMLAttributes<HTMLDivElement>;

export const CharacterSelectionDrawer = () => {
  const sketchpadContext = useSketchpad();
  return (
    <Drawer
      open={sketchpadContext.baybayinCharacterDrawerOpen}
      onOpenChange={sketchpadContext.setBaybayinCharacterDrawerOpen}
    >
      <DrawerContent className="flex h-[70%] flex-col bg-neutral-white text-blue-200">
        <DrawerHeader>
          <DrawerTitle className="flex flex-col items-center justify-center gap-2">
            <span className="text-2xl font-semibold text-blue-200">
              Select Baybayin Characters
            </span>
            <span className="text-sm font-normal text-blue-300">
              This will guide you in sketching.
            </span>
          </DrawerTitle>
        </DrawerHeader>
        <div className="grid h-full w-full grid-cols-4 justify-items-center gap-2 overflow-y-auto px-4 pb-6 sm:grid-cols-6">
          {baybayinCharacters.map((label, index) => (
            <CharacterSelectionItem
              key={index}
              label={label}
              character={baybayify(Array.isArray(label) ? label[0] : label)}
              onClick={() => {
                sketchpadContext.setSelectedCharacters([
                  ...sketchpadContext.selectedCharacters,
                  baybayify(Array.isArray(label) ? label[0] : label),
                ]);
              }}
            />
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export const CharacterSelectionItem = (props: CharacterSelectionItemProps) => {
  const [showLatin, setShowLatin] = useState(false);
  const timer = useRef<number>(0);
  const clickTimeout = useRef<number | null>(null);

  const start = () => {
    timer.current = window.setTimeout(() => setShowLatin((v) => !v), 600);
  };
  const end = () => clearTimeout(timer.current);

  const handleClick = () => {
    if (clickTimeout.current) clearTimeout(clickTimeout.current);
    clickTimeout.current = window.setTimeout(() => {
      props.onClick?.();
      clickTimeout.current = null;
    }, 200);
  };

  const handleDoubleClick = () => {
    if (clickTimeout.current) {
      clearTimeout(clickTimeout.current);
      clickTimeout.current = null;
    }
    setShowLatin((v) => !v);
  };

  return (
    <div className="grid w-20 shrink-0 place-items-center">
      <div
        role="button"
        tabIndex={0}
        aria-label={
          props["aria-label"] ||
          (props.character ? `Select ${props.character}` : "Add a character")
        }
        className={`flex size-20 cursor-pointer items-center justify-center rounded-md font-[Baybayin_Simple_TAWBID] shadow-none transition-colors duration-200
                    ${props.bgClassName ?? "bg-blue-300 text-blue-900"} 
                    ${
                      props.hoverBgClassName ??
                      "hover:bg-blue-200"
                    }`}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          props.onClick?.();
        }}
        onMouseDown={start}
        onMouseUp={end}
        onTouchStart={start}
        onTouchEnd={end}
      >
        {!props.arrow && (
          <p
            className={`text-center text-2xl font-semibold text-blue-900 ${
              showLatin ? "font-[Poppins]" : "font-[Baybayin_Simple_TAWBID]"
            }`}
          >
            {showLatin
              ? Array.isArray(props.label)
                ? props.label.join("/")
                : props.label
              : props.character}
          </p>
        )}
        {props.arrow && <ChevronDown size={32} className="text-blue-900" />}
        {!props.character && !props.arrow && (
          <Plus size={32} className="text-blue-900" />
        )}
      </div>
    </div>
  );
};
