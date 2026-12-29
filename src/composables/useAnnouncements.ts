import { computed, type Ref } from 'vue'
import type { useGame } from '@/composables/useGame'

export const useAnnouncements = (
    game: ReturnType<typeof useGame>,
    showInput: Readonly<Ref<boolean>>,
    showResult: Readonly<Ref<boolean>>
) => {
    const gameAnnouncement = computed(() => {
        const { level, score, lives, paused } = game.state.value
        if (showInput.value) return `High score: ${score}. Enter your name.`
        if (showResult.value) return `Game over. Score: ${score}.`
        if (!game.isActive.value) return ''
        if (paused) return 'Game paused.'
        const remaining = `${lives.current} ${lives.current === 1 ? 'life' : 'lives'} left.`
        if (game.transition.value === 'lifeLost') {
            return `Life lost. ${remaining}`
        }
        if (game.isFrightened.value) return 'Ghosts are frightened.'
        return `Level ${level}. ${remaining}`
    })

    return { gameAnnouncement }
}