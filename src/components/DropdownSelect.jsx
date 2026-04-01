import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export function DropdownSelect({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  variant = 'panel',
  placement = 'bottom',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const optionRefs = useRef([])
  const id = useId()
  const labelId = label ? `${id}-label` : undefined
  const menuId = `${id}-menu`

  const activeOption = useMemo(
    () => options.find((option) => option.value === value) ?? options[0],
    [options, value],
  )

  const activeIndex = options.findIndex((option) => option.value === activeOption?.value)
  const controlLabel = `${label ?? ariaLabel ?? 'Select option'}: ${activeOption?.label ?? ''}`

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const focusTarget = optionRefs.current[activeIndex >= 0 ? activeIndex : 0]
    focusTarget?.focus()
  }, [activeIndex, isOpen])

  const ActiveIcon = activeOption?.icon

  function closeMenu() {
    setIsOpen(false)
  }

  function focusOption(index) {
    const normalizedIndex =
      index < 0 ? options.length - 1 : index >= options.length ? 0 : index

    optionRefs.current[normalizedIndex]?.focus()
  }

  function selectOption(nextValue) {
    closeMenu()
    onChange(nextValue)
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }

  function handleTriggerKeyDown(event) {
    if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      return
    }

    event.preventDefault()
    setIsOpen(true)
  }

  function handleOptionKeyDown(event, index, nextValue) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusOption(index + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        focusOption(index - 1)
        break
      case 'Home':
        event.preventDefault()
        focusOption(0)
        break
      case 'End':
        event.preventDefault()
        focusOption(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        selectOption(nextValue)
        break
      case 'Escape':
        event.preventDefault()
        closeMenu()
        triggerRef.current?.focus()
        break
      case 'Tab':
        closeMenu()
        break
      default:
        break
    }
  }

  function handleBlur(event) {
    if (!rootRef.current?.contains(event.relatedTarget)) {
      closeMenu()
    }
  }

  return (
    <div
      ref={rootRef}
      className={`dropdown-select dropdown-select--${variant} ${
        placement === 'top' ? 'is-upward' : ''
      } ${isOpen ? 'is-open' : ''}`}
      onBlur={handleBlur}
    >
      {label ? (
        <span className="dropdown-select__label" id={labelId}>
          {label}
        </span>
      ) : null}

      <button
        ref={triggerRef}
        className="dropdown-select__trigger"
        type="button"
        aria-haspopup="listbox"
        aria-controls={menuId}
        aria-expanded={isOpen}
        aria-label={controlLabel}
        onClick={() => setIsOpen((currentState) => !currentState)}
        onKeyDown={handleTriggerKeyDown}
      >
        {ActiveIcon ? (
          <span className={`dropdown-select__icon tone-${activeOption.tone ?? 'primary'}`}>
            <ActiveIcon size={16} />
          </span>
        ) : null}

        <span className="dropdown-select__value">{activeOption?.label}</span>
        <ChevronDown className="dropdown-select__chevron" size={16} />
      </button>

      {isOpen ? (
        <div
          className="dropdown-select__menu"
          id={menuId}
          role="listbox"
          aria-label={label ? undefined : ariaLabel}
          aria-labelledby={labelId}
        >
          {options.map((option, index) => {
            const OptionIcon = option.icon

            return (
              <button
                key={option.value}
                ref={(element) => {
                  optionRefs.current[index] = element
                }}
                className={`dropdown-select__item ${
                  option.value === value ? 'is-active' : ''
                }`}
                type="button"
                role="option"
                aria-selected={option.value === value}
                tabIndex={option.value === value ? 0 : -1}
                onClick={() => {
                  selectOption(option.value)
                }}
                onKeyDown={(event) => handleOptionKeyDown(event, index, option.value)}
              >
                {OptionIcon ? (
                  <span className={`dropdown-select__icon tone-${option.tone ?? 'primary'}`}>
                    <OptionIcon size={15} />
                  </span>
                ) : null}

                <span className="dropdown-select__item-label">{option.label}</span>

                {option.value === value ? (
                  <span className="dropdown-select__check">
                    <Check size={13} />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
