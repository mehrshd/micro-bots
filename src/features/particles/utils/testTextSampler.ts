
import { TextSampler } from '../core/TextSampler'

const points = TextSampler.sample('MICRO BOTS', {
  width: 1200,
  height: 500,
  fontSize: 160,
  sampleGap: 5,
})

console.log('Generated text points:', points.length)
console.log(points.slice(0, 10))
