import { defineQuery } from 'next-sanity';
import { linkPartial } from './link';

// @sanity-typegen-ignore
export const blockMarksPartial = defineQuery(`
  ...,
  markDefs[]{
    ...,
    _type == "annotationLink" => {
      reference {
        _type == 'reference' => @->{
          ${linkPartial}
        },
      }
    },
  },
`);
