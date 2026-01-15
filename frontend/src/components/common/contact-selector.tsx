'use client'

import * as React from 'react'
import { Check, ChevronsUpDown, X, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export interface ContactOption {
  id: string
  name: string
  phone?: string
  avatar_url?: string
}

interface ContactSelectorProps {
  contacts: ContactOption[]
  selected: string[]
  onSelect: (ids: string[]) => void
  placeholder?: string
  multiple?: boolean
  disabled?: boolean
  className?: string
}

export function ContactSelector({
  contacts,
  selected,
  onSelect,
  placeholder = 'Выберите контакт',
  multiple = false,
  disabled = false,
  className,
}: ContactSelectorProps) {
  const [open, setOpen] = React.useState(false)

  const selectedContacts = contacts.filter((c) => selected.includes(c.id))

  const handleSelect = (contactId: string) => {
    if (multiple) {
      if (selected.includes(contactId)) {
        onSelect(selected.filter((id) => id !== contactId))
      } else {
        onSelect([...selected, contactId])
      }
    } else {
      onSelect([contactId])
      setOpen(false)
    }
  }

  const handleRemove = (contactId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect(selected.filter((id) => id !== contactId))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            'w-full justify-between font-normal',
            !selected.length && 'text-muted-foreground',
            className
          )}
        >
          <div className="flex flex-1 flex-wrap gap-1">
            {selectedContacts.length === 0 ? (
              placeholder
            ) : multiple ? (
              selectedContacts.map((contact) => (
                <Badge
                  key={contact.id}
                  variant="secondary"
                  className="mr-1 mb-1"
                >
                  {contact.name}
                  <button
                    type="button"
                    className="ml-1 rounded-full outline-none hover:bg-muted"
                    onClick={(e) => handleRemove(contact.id, e)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))
            ) : (
              <div className="flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={selectedContacts[0]?.avatar_url} />
                  <AvatarFallback className="text-xs">
                    {selectedContacts[0]?.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span>{selectedContacts[0]?.name}</span>
              </div>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Поиск контакта..." />
          <CommandList>
            <CommandEmpty>Контакт не найден</CommandEmpty>
            <CommandGroup>
              {contacts.map((contact) => (
                <CommandItem
                  key={contact.id}
                  value={contact.name}
                  onSelect={() => handleSelect(contact.id)}
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={contact.avatar_url} />
                      <AvatarFallback className="text-xs">
                        {contact.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm">{contact.name}</span>
                      {contact.phone && (
                        <span className="text-xs text-muted-foreground">
                          {contact.phone}
                        </span>
                      )}
                    </div>
                  </div>
                  <Check
                    className={cn(
                      'ml-auto h-4 w-4',
                      selected.includes(contact.id)
                        ? 'opacity-100'
                        : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
