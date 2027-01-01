import type { ISbStoryData, SbBlokData } from '@storyblok/vue'
import { useLocalizedStoryParams } from '@/composables/useLocalizedStoryParams'
import type { StoryblokSpace } from '@/types'

type State = {
  space: StoryblokSpace
  jobs: SbBlokData[]
}

export const useStore = defineStore('store', {
  state: (): State => {
    return {
      space: {},
      jobs: [],
    }
  },
  getters: {
    spaceLanguages: (state) => {
      const defaultLocale = ['it']
      return state.space?.language_codes
        ? [defaultLocale].concat(state.space?.language_codes).flat()
        : defaultLocale
    },
    lastJobTitle: (state) => state.jobs.find((item) => !item.end_date)?.job_title ?? '',
    remoteBeginning: (state) => {
      return (
        state.jobs
          .slice()
          .reverse()
          .find((item) => item.is_remote)?.start_date ?? ''
      )
    },
    yearsOfRemote() {
      return getDurationInYears(
        typeof this.remoteBeginning === 'string' ? this.remoteBeginning : '',
      )
    },
  },
  actions: {
    async fetchSpace() {
      const storyblokApi = useStoryblokApi()
      this.space = await storyblokApi.get(`cdn/spaces/me/`).then((response) => response.data.space)
    },
    async fetchJobs() {
      const storyblokApi = useStoryblokApi()

      const { getParams } = useLocalizedStoryParams()

      this.jobs = await storyblokApi
        .get(`cdn/stories`, {
          ...getParams(),
          is_startpage: false,
          starts_with: 'experiences/',
          sort_by: 'content.start_date:desc',
        })
        .then((response) => response.data.stories.map((item: ISbStoryData) => item.content) ?? [])
    },
  },
})
