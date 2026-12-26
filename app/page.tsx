import { Hero } from '@/components/home/Hero'
import { Categories, NewArrivals } from '@/components/home/Sections'
import { Story } from '@/components/home/Story'
import { Newsletter } from '@/components/home/Newsletter'
import { Rack } from '@/components/rack/Rack'

import { Trim } from '@/components/ui/Ornament'

export default function Home() {
  return (<><Hero /><Rack /><Trim kind="frieze" /><NewArrivals /><Story /><Categories /><Newsletter /></>)
}
