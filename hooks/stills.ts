// The finished pictures shown where no shader plays: a phone, Reduce Motion, or
// a graphics card that can't keep up. Each is a frame of its scene. Under every line of
// characters goes a line of letters that names each one's color, `a` for the first.
//
// The app reads the characters as code too, and won't play a scene whose picture holds too
// many unclosed brackets or quotes, so all but the spider are drawn without any.

const escaped = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '\u00a0')

const still = (inks: string[], art: string, tint: string) => {
  const rows = art.trimEnd().split('\n')
  const tints = tint.split('\n')
  const tall = 882 / rows.length
  const lines = rows.map((line, row) => {
    if (line === '') return ''
    const runs = (tints[row] ?? '').match(/(.)\1*/g) ?? []
    let from = 0
    const spans = runs.map(run => {
      const text = line.slice(from, (from += run.length))
      return `<tspan fill="${inks[run.charCodeAt(0) - 97]}">${escaped(text)}</tspan>`
    })
    const length = (line.length * tall * 0.582).toFixed(1)
    return `<text y="${((row + 0.8) * tall).toFixed(1)}" textLength="${length}" lengthAdjust="spacingAndGlyphs">${spans.join('')}</text>`
  })

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1634 882" preserveAspectRatio="xMidYMid slice"><rect width="1634" height="882" fill="#1b1c1e"/><g font-family="Consolas, monospace" font-size="${(tall * 0.973).toFixed(1)}">${lines.join('')}</g></svg>`
}
export const SPIDER_STILL = still(
  ['#5a5f62', '#82fd61', '#848e8f', '#34a122', '#817e31', '#307328', '#6e7577', '#45d52a', '#59a74b', '#baba3f'],
  String.raw`              -                  ^                     .            ^           '     .,          J                            _             ,                ,                 '       -.        .   7      .
                                      .      .-'      .                              .''                               .       '            . -               '           .       -.               \
        .           -                ^                                  .          -     _                             L                       -.         .                         '      '-.     .         .
       .    -       '                     \         '                   '                "          :     ..           .                 )                                                   '     .          .
           -       .                               '   .-              .    _          .-  .                                 J          .                               -      -        J           .
           '                                    '     .               .     " .                                                             -        .'     -             .      .
                                                    --                     .     ,           ~             J          >     L         J                      -                    --          .     .
    '                               .    .     .                   .      .      \        .           _     .                '.                  _     -      -      -        ,                .                 .
   '    .-                          -   -      -          L      -              .              L           .L        ,     .       ,           .        -      -.                 '      .                 .
       .                                '                      ,        '      .     L      .   .                    "             "        .,                         '"                 .     -           .
      .                                .                       .    .  '              '                 Y                J          -               -      -.     J                       -
"'   _.      .      .                                          .    ".      .           _,       '"      \          )            "       .            .      .          .                  -     '      .      ,
            >                                -                            ,                                  >                          >-                   J                        -            -,    =     -
                 ''   ..,      .                                          "      .            .      ,        .         "  . \      .                    ,   '      .          .             '   .  " ' .
                        .   -- L    -                                     .   -L             --               L    -          -      L            .   -                                 .  -->     .    .
                        .      . ''\  ,..,                         .              .,        .   .  '   _  ,_  .      ..          .,        .     ."                              _,.    "          .           .
                        .                   -- >            -      -               .             <     -                 ---      -    -     .                 -      -      <                     .           .
                        .      .   .             ''  _.     '           .          .   '..    .      .      _._   .,   '     .,          ,  '"      .               . - ''   .                     .
                        .      .   .                        --...                           ..-      -   --         -c..               . .                  ...-->           .                     .
                        .                             .          "  -. .               .    '      .   _                 ..        .-' .             ..,-  '          .      .                      .     .
                        .          .                  .          .      '''    ..               '             < ''>...   -     .> '           ..< '''      .          :      .    -     .           -     -
                        .          .                             '   .          '. --_      .        -.    -/      " '..    --  .     .  --'          .               :      .          .                        '
                              .                                      -           .   .   '' < ..-    -   .. - .    .    ,. '.  ,,-                          .     -   '       .
                             .                       '                               .          '  ' -   _    _ "'.,_.-_   -'          .   .           .     ,     _   .,     .,    ,----.,----/-----:^-    '
   -      :    :      >      -    c     )      c ...( ....c...).....-.....c.....>......... .......... .....'>   .     '' c... :..-.    >    c     > '''-''''''''''' '         .     -          -           .
                .                       '      .               .          .          '    '    '     "   \  --, .  ..-   ,    .  -     .                    -     .   .            ...  .     -     -            .
    -           .                        .                                 .                     ..  )   '.   L~:<)c    .'    L.       :                    '     :   :      -'\,. '... -    .'
    '       -    -      .          .                                  .    -              ,     7.       7 -    T 7.  _7    -    "     \.                  .      L   J     .  .'.\%(TJc  ..)~><^  .      .
            '           .          .                                                  -c  '          ).    )>-  .  >-(     )           '   c               .      L   J        ..\)@@\@/, .)',.    .     .
                        .           .     .                      .    _,    L   7                ''          -_ , _       .    _                 "     ,   .      L           .. \:(_c<,  \(.L     .    .-     .
.                       .      .    .     .                      .     .          .    .      c        \  .   " ' '       -c  .'               -'     -"   )      ' . .,.\/--"T../\JT):" _T''/.,.. .    .      '
.                       .           .     .                ,     \           .         .            .,    L  "     ,  .  L   _      _    .     '     -            ' "' .,    .J%'.%T.''L /-:%'..7%c^    .
.                       .          .           .    L       .                      -   )-       .    '      .  ~   "  >      '     .'    .          -    '      .-     .   )- ..T_JLY <' L)@'L..'. ^\,  .
.                       .          .      ,    *                         -         J      .      ,     7               ,   ^             L         .    .      .      '   .   .\:'_)    :x(..L..   :
.                       '          .      '-     .                       '            -   -.     '        -            "          L   -'     \    .           .     .    .   ._7.,\L\__,)/.__").
.                            7      .             .   '            :      .   ^.       -            .      J   '    '        J       ,     .-     ,    .     .     '         >% :^TMYTYT'.7*,..7L   ,   .
.                 .                         .     -    '           :      L     .           \       '                     .          "    .     .-"    .          '     -  ..* .':JL(Y%@,"\x'   "\,-'  -
                   -            .            .     -    .          :        -.   '                        L   _     J    7.     _.       ,     .       ,    .           '  ,^ .' :@.\c@\)(J(      :,  -'      ^
    )         -           .                   .                    )          .    .     )      'c            "      .          ' .      ' .         . "   .           .  _"  .   @'J:' _"_@,.     "_-      -
.     -                    .                                  _.                    .  .        .                          _        .-      . -           .J          .  J"  -   JLJ\("J@.J%L       "c     -
                      .                                       "                 .    .        ',         '    .      _     "       .,        \    '             L     J >        J:J.':7L.J"%       ' \   -      .
   .     .             .     .    .                      ~ .                     .   L                        L             .           .       _'      '      '      J     '    7:'L     J.T,     .   >-       .
    .            .     -           .                _,      .                     _         ,        . '      .                                 " .    '              --   .    .L'.J .   <.:c                 .
                 -            '    .           _             '                              J          ,                     J         L     .              '       -'          .'          .T         '
                        .      .   .           " .       -    '                      '-               -"     _         L          .        .        ',     '               ),   J.           ".               -
                        .      .    .     .        -      -      -           ~         -             :                          ,                     -.         .-     .                     . .
                        .      .    .     '                                             _,.          " '     _  . .             '        '"              .            .        .-'            ..      '      '
                               .    L                       -             -        -          --                      ->-           -      -    - -     -~ -    -            -      -          .      -
  .                 .          .,                                       .' .         .             _                          ,._./                 . '      .      '      .        '" .
                    .            -      -                                            > ---               -.       ---.                     -  c               <                          --    .
         .     .    .    , '        .     .               .          '..                    '-.    .        "''                 ' '    ''       _          .-'    '     .      .        '  '-. .
               .     ..-  -.          -                            -     -.                     -..  - -    .                    ...-  -     .--         -     .->-                            <.
    .             ..'-.      '               .              .    _          -     ' -..           '' ' --.  .                .- '          .      .   .      .      . .                      '   ' ..     :
    .          .<'    '        -        -                          '                   '' .               ''< ''''''''  .. ''            ''     '                    .<      -      -     -        -<     :
    .     _ --                   .        .                   .       --.       --    --    -   . ---                ----'            ..            /      '       -' '                 .-       '      - :
    \   _  -        -      -.      .            .           -  ' .                  '' ..     - -         . .              .,. '''''''>       .. '             .         -.      -                      ._^..
    _--     -.        .             '            .        .        .      .                     '     ---      --         '                            ..    .-           ^      '            -'      . '      _
.. "'":       '.              .              -   -       -.                .                '. '          'J'                              '       .  ''    .          ''   '-        -     .-      .           '
       '-,      '-.            '                            -          -    "   --            '------                                ---'       -         _'        .          _           -       .
          ,        .       -           '             -                  -              .                   ..         ..   .  .          -  .         .           .        .   '..        -                '
'-         "        .                   '      .   .*           -.       "                                ''               _             '_                     -                  _             '       -       .
 '-_        '-       .              -     .     . .               .                                                        '                                   -                   '-    .      '       -
    '.        --      '      '-            .     L                                          7                                                  '              ''                     -  .      '
      '<        -,      .            .      .                        .                                    c                 >-              .-'                            .            c    .               '
_       <.        _      '            .     _                    .   ^                    .                                                  '                   _                          .       -      -
 _      '-_        .             .     .    '          '           c                      >                                                                      '      -'                 >-            .
`,
  `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccca
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaac
ccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccca
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccccccccccccccca
aaaaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaac
cccccccccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaacccccca
aaaaaaaaaaaaaaaaaaaaaaaacccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccaaccaaccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccaaaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacaaaaaaaaaaaaaaaaaaaaaaaaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccaaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccaaaaaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffffffffffffffff
ffffaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccaaaacccccaaaaacccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffhhddddddddddddddfffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacaaaaaccaaaaaaaaccccccccccccccccccaaaaccccccccccccccccaaaaaaaaaaacccccccccffffbbiiiddfhfffffffggggggg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggfffffiiifffffffcccccccccccaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccaaaaaffffffhhffdddifffffhffffffffggggggggggggg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggffffgggggffhffhhfffdddddbfffddddddddg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggffffhhdddffhhhfiiiifffddddg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggfffffhhhhhfffffffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccaaaaaaacccccaaaaaaaaaaaaaaaaaaaaaaaaaaaadddddhffdddddddddd
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccaaaaaaaaaccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhffdhhhhhffiiifffffffggggg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggffffffdddibbeefffffffdddaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffffffhffejjeeddddddddddddaaaaaaaaa
aaaaccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccaaaaaaaaaaacccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddaaaahfhffffffhffffffffffffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccaaaddddaaaadddddddhffhhhhhhhhhfffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccaaaaaaaaaaaaaaccccccccdddddddddddhfffiifddhhhhhhhhaaddddaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccdddddddddhffffffffaaaafffffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffaaaaafffffffffffffffffffffffffffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffffffffffffdddddddddda
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccccaaaaaaaaaaaaaaaaaaaccccccaaaaaaaaaaaaaaaacaaaadddddddddddddddddddddddddddddda
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafaaaaaaaaaaaaaffffffffaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffffffa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaca
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
`,
)

export const SEA_STILL = still(
  ['#8fadae', '#56696f', '#7b7d70', '#d2d5b3', '#93968b', '#a1bc73', '#ca9bea', '#6b8e95', '#97d1d4'],
  String.raw`%7J7|%X%|T|||:|,||||J__|T|L||T:^|L||7J78%%%%88%8%X%TXX7JTY^TT|^|^::|,,||J||,L|,||_|,:|:T|T^T^|XYXT%X8%%%%X%J7T||^T^::J:|:|,L__J||L||LJTJ|J,TLTTJJT|TTX
:T|J%LLX8XJJJL||L|87JXJXXX%%XTJ|,L||JTXT|LTX%JX|T|L:T|:::::L|_,,JXXLXXLXJJJJX%L%XX_T_L|L:::::::L||T|XTTX|T|||T::|:|_JXX_TXXLJ7%JX%%X%c%X88LXL||||:::::
|T|J%XXT7XXYTT|^^T7|T|T|TY77TJTTTLT7XJ7||T|L||T||:|:^:^::||TLT|T7T7TTTT^7^^^TTTTTX7YY|TL||:^::^T||7|XTT|X||||T:||T|T|JT77TTTT|TT||L|X%%X8XXX|T|7||::^:
|J||T|||||^^^......^^^^:^^^^^7^^^T^^||T|||T|||J||^T^:^^:^:^T|T|T^^^^:^........^^^7^^^|^T^^^^::|T:|||||||X||||T^:^T^^T:T^^T^^:^^:::^^^|||TT|TTT|T||::.:
^7|T^TT^^....      ...............:^^^:^TTY|TTT|^^^..^................. .  ...................^:^^J|7|J|T^^^^......................::.:7^:^:..^.......
^.:::::.....    .......................::^::^:.^.....       ..........................     ......:^:::^:..............:::::::....::::::........       
.:..................................^::.:.:........ ..     ........................... .............:..............::::::::::::.:.:^::::.......       
::::.:::....  ..    .     .......:::::::::::.::.................. ....            .. ..........::::::::.:..::..:.,::|||^:::::::::::::::...............
:^:......                  ......^^.:^.:::^............. ...                            .......^:^:^^........:::::|||||||||:::::::^.......  .    . ...
:^......   .   .. ... ............:..:.:.::...... .... .            ..  ... . .  .     ........::::::........:.:::|||XX||||||||:::::.....  .       ...
........  ..  .................................                ........ .......................................::|||X%88X||||||:::::...... .          
............ ...      ..........:::............           . ......              ...............................::|||X%%%XT||||_:::::.........         
........                  .....:,oXXXx_....................                           ........................::^||||TTT|||||^7:::..,,.       . ..... 
....                      ....:X%%%%X||%.........                                       ................. ......::^^^||||||_888888oJJ%X,              
.              .   ...........J|||%%X||TL.                             ...         .  .............          .....:::::^||8%%%%%8|X%%7J_..     _,     
.    . .. .......  .....^..:::77T%%%%%JT^. .           .    ...... ..  .    . . . ........::....... .        ....^::^^:^|%%%%X%8%|TXT|XX|xc,.,c%^     
 .......  .             ......:^|%T7|X7^.......    ..... .  ..                      ................  . .  ..........:::^%__,TTT|||||||||||||TXX^.   .
....                    .......::X|||J::....... . ......                             ......................... . ......:|%%|TJ.X.,^|c,JJ|T|||TXXT. ...
                  ... .........:^T|^|^::  ..  .      .                  .     .  .   ............. ..            .  ...J8X%|_LXL,:||78XX|||YXXTXT.   .
                 ..............::^|:^...               .                   ..    . ...........                      ...:%8XYTTJT||||^^^Y,.. ^TT7^     
                  . . ...........:|^:....              .                           ...........                     .....^^^^^^^^^^^.   ..^.  .J7^     
  .              .       .    ...:^....... .,.... ..  :.                            .............   .    .           .. ..                 ..  ^^ .  .
                 .    ..... .....,...: ..   TY%8_._.   .                          .  . ... .                         ..    . .             .          
                .................^  . ...     ^Y7TL   .                         .......                             ... ......              .         
               .........,8%MT7,_,,.. ...          ^    ..                      ............                      . ..........              ..         
.... ........  ......^XYTT^.,X,T78AL........... . ........ ......    .        .......................   ...... .............  .        ..  ....... ...
               .     .^  _x8XTT^^^^^. ...,:   .       ..                                .               .                                  ..    . .:,
               .X.    .  ^^^^^      _8XXXL.          .                                                                                       ..|.  :, 
               :7,............   .J8%%T^ ^                                     .... .                               . . ..                 .. JL    T.
              :.TL  ...__....    .T^^7.       .._.,   .^                              .                            ..                       ..%L   .JT
              . :XL J%%%%%c,T         ..  .,_J8T%TX.^:                                                       .   .                         ..,X^...Tc.
               ..%_.  ^^V^^7Y             .7TTT   TL ..                                                                                     .8L   . ,c
           .   ..^%,. .                           .Y:                                                                                      ..T%   :,T 
 ... ......:..:..|JJ. ........ .... ....   .      .X,..:   ....... ........ ........ .... ..               ... .................. ........ .:X%:.:^T.,
.................T7,.               .....          ^X.                ..                                  ........                    .   ..:JL. ..:TT
...............:^^|X:............ .............    ^X^..        .   ...............           .......................        ..   .....,....^TX:.^T,..
..............,:.:TLT....::........................:XX...........................................................:.....:...............7L...:|%X...:Jc
........  .....^.JJT,...:,^................|,.......|%,......................................................:.........c:..............J^...:J8,:c,T^.
.^...........,^:.^T%L.....L^........:......X,......:8%^.......................:.............................^_........:J...............7|....T%X:^TL:,
............_^^c.:TX7....^L:.............:JX.......^T%L....................................................:7.....c...:J:.............:J7....|%XL..JT^
.....^.......:,:.|XT,...^.:^.............|%,.......:|%|...................................................:.:^...L:^..:J^........:,...:T|....|8L^TA|..
..:::|T:::::^:,L,|J8|...,^^:^...:.....:.^|%^..^...:|%|::.........:.....:^:....:..^:..:::::::::.:::..^......_:T...^T:T.::^.....^.::....:JX..:^TJXT:::,|
:::||||||||,X|X%XTX|::..^::.:...........:T|^........TX,........................::::::|:|||||::|:::::......::.:...::.:.::^......::.....|T,.,,oX||XX|||.
|||||||,||7XX8XXXT||^::Jc|L|:::::,|:::::|Y,........|XT^..::::::::::::,::,:::||,||||||||||||_|||||||||::::::::::::,,,::|:::....:.:...__XXXXT8XX%XXX||^:
_,_||L|c||JX%%YYX|^^^:::8%XTT^^||,,|__|||||T::::::,||||_|||T|T||T||||T||_|,|,|T|TT|||||T,_J|||cc||||JJ||TL|||T|||T,_|J|||L,_,:_^,:,:%%%%X||TXXT7T||^::
XXXY|ccX||^^^^^^:::::..:%|^^^::_||X%%T||^Y||||T|||||||||TTTTTL|TTT||||||X|||||||||||Y|c|XXJJ|||TTTT77|||TTTTTT||T|||XX|X%XTXT:7|||||%%77|^^||T^:^^::.:
7||||||X|X|.:::::.....:::^::...JX|T||T^::,_L||||XYVYY||||YYXXXXXXc,LT,J_J___,,_____7_LTLTJ|T|Y|XYXXXX|XXXXXXXX|XX,,T_7T|T|T^^::|7Y||,^^^:::::::..::.::
`,
  `aaaaaiiihhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiiiiiiiiiiaaaaaaaaahhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhaaaaiiiiiiiiiaahhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaahhhi
hhhhhhaaaaaaaaaaaaaaiiiiiiiiiaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhaaaaaaaaaahhhhhhaaaaaaaaaaaaaiiiiiiiiiiihhhhhhhhhh
hhhhiiiiiiihhhhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaahhhhhhhhhhhhhaaaaaaaaaahhhhhhhiaaaaaaaaahhhhhhhhhhhhhhaaaahhhhhhhhhhhaaaaaaaaaaaahhhaaaaiiiiaaaaahhhhh
hhhhhhhhhhhhhhbbbbbbbbbbbbbbbhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhbbbbbbbbbbbhhhhhhhhhhhhhhhhhhhhhhhaaaaaacccccccccccccccccccccccccccccccccccccccc
ccccccccccccccccccccccccccccccccccccccccccaaaaahhhhhhhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbhhhhhhbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccccccccccccccccccccccccccccccccc
cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc
cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc
cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccffffffffffccccccccccccccccccccccc
ccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccffdddfffffffcccccccccccccccccccccc
ccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccfddddfffffffcccccccccccccccccccccc
cccccccccccccccccccccccccccccccccggggghhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccfffffffffccccccccccccccccccccccc
cccccccccccccccccccccccccccccccgggggghhgbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccccccdddddiiiiiiibbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbghhhggghhhhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccccdddddddhhiiiihbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbagggggggbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccddddddddhhhhhhhhhhhbbaahhhhhh
hbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbggggghhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbddaahhhhhhhhhhhhhhhhhhhhbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbeddeeeeeeeeeeeiihhhhhhhhhbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbeddddeeeeeeeeeiiihhhhhhhhhbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbhiiiaaaaahhhhhhhhhbbbbhhhhhhhhh
hhhhhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbhhhhhhhh
hhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdddddbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbeeeeeeebbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbedddacceeebbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbeeeeeeeeeeddabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbbbbbbbbbbbeedddeccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc
ccccccccccccccccfbbbbbbbbbbbbbbbbbbbbdddcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc
ccccccccccccccccfcccccccccccccccccadddebbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffffffbb
bbbbbbbbbbbbbbbbbfffbbbbecccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccfffffbbb
bbbbbbbbbbbbbbbbbfcccddddddcccccccccccccccccccdddefbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfccccccc
cccccccccccccccccffbbbbbeeeeeeeeeeeeeeeeeebffffffffffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfffffbbbb
bbbbbbbbbbbbbbbbbbfccccccccccccccccccccccccccccccccfbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfffffhhhh
hbbbbbbbbbbbbbbbbbffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffccccccc
ccccccccccccccccccffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffbbbbbbb
bbbbbbbbbbbbbbbbbbbfccccccccccccccccccccccccccccccccfcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccfccccccc
ccccccccccccccccccfffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfccccccffbbbbbb
bbbbbbbbbbbbbbbbbbffcccccccccccccccccccccccccccccccccdcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccffbbbbffccccccc
cccccccccccccccccccffbbbbbbbbbbbbbbbbbbbbbbfccccccccffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffbbbbbffcccccc
ccccccccccccccccccfffbbbbbbbbbbbbbbbbbbbbbffbbbbbbbbfffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffbbbbbdffbbbbb
bbbbbbbbbbbbbbbbbbfffbbbbbbbbbbbbbbbbbbbbbffbbbbbbbbfffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffbbbbbffcccccc
ccccccccccccccccccfffbbbbbbbbbbbbbbbbbbbbbdcccccccccffcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccffbbbbbfffccccc
cccccccccccaaaaiiiihhhhhhhhhhhhhhhhbbbbbbfffbbbbbbbbfffbbbbbbbbbbbbbbbbbbbbbbbbbbbbeeeeeeeeeeeeeeeeeeeeebbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfccccaaaaaaahhh
hhhhhhhhhhhiiiiiiaaahhhhaaaaaaaaaaaaacccccccccccccccffccccccccccccccccccccccccccccccccccccceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeebbbbbbbbbaaaaaaiiiiiiihhhh
hhhhhhhhhhiiiiaaaahhhhhhiiiaahhhhhhhhaaaaaaaccccccccccccccceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeiiiiiaaaaaaaaahhhh
aaaaaaaaaahhhhhhhhhhhhhhihhhhhhhhhaaiiahhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiahhhhhhhaaaaahhhhhhhhhhhhh
ddddddddddeeeeeeeeeeebbbbbbbbbbeeeeeeeeeeeddeeeeeeeeeeeeeeeeeddddddddddddddddddddddddddddddddddddddddeeeeedddddddddddddeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
`,
)

export const WHEAT_STILL = still(
  ['#6e7372', '#ecebef', '#cbc174', '#8c8f9a', '#989466', '#b7b9c5'],
  String.raw`   ^:::||TX|,..L...................^:......:::7|%|||||::::::^|::::....   .::|TT^:::::::::::::::::..::::|^.           ^   .X%8%8||^^       .|X%%8XT|^:.
 .^J.||||X7J%%L,,...................:::....:YX8XXXLXL|||:|:||||||||||,::::::||L|:||:::::|:||::||:.::||||L:..            ,X%%%%X|^  .   ^._,8%%%7|^:::.
   . .^XXX%%%%%%%X,..............::::::.:::^^X%8%8%8%|||^^:|||XXXX|XL||^^^^:|XX|||||:^|^^^^^:||^::^^^||||^:.          .,X%8%T|^^       _XX%8TT^^:^^   
      ..TTX8XXX%XXXL...........:::::::::::^|X|||XX8XXX||::::||||XX|XXX|:::^^^|%XT7||||||::::^|::::::::^:::          .,||XXTT^^       .JXXT||:^:.      
        ..7M%XYVTTY:.........:::::^::,:::::T88,X888%%8X||:::::||T|%%%%X|:::::||T^:|XX%XL::::::^^::::::...          :X88XXT^        ,xX%XT|^::^.       
  .      ....................::::_x88%88L:::7%%%%X%8%%%8|||:::^^^|T%%%%T:::::^^:|||77YT||,_|::::::::::          ...|T88%|^       .,8%%%|||^^       ._o
           ...............::::::J%%%%%%8%%:::^XX%8%%%7TYTT||^|:..JX%%%%||:::::::||TT|T|L|77|^:::::::.   .     .:|,,88%7T   :    .^^ .^||^^  c    .J%X%
      ..Y,..........:...:::::::|%%%%%%%%%%L|::J7X%%8X|T^^^^...^:J88%%%XLJ|::||L:::|||XX88XJ^:::::^   .,.,   .,|XX%XX7T^.           .. ..      ..:JTX8%
 .    ....^...............::^^:^%%%%%%%%%%L|%A|:^T%TT|:.......:,7%%%%%8X%||||:^::::||X8%XT^:.       .|Y|L..::T|TT||^^.         . ,:^.:^:^..::::::||X%X
 .   ... ...............::::::::%%%%%%%%%%|:^::::.T|,|^:.,,,||:T|||TT%XX8X|||:|^^^|J|%%X||::      _|J|:^^::^.:^||Y||:.      _:7.^^..^^|7^^:|||||7||T||
 .  ........:...........:,,:::::|7%%%%%%T|:::::::.,.^,||,||%X||||||||||TX%X|::^...^JXX|||^.. ..  .T^^^     .,,|||,||^      ..:^      :|,:|||||||||^^^:
:_,_.........,.........:,X%88X___,||||||:|:,,:___J%,:|T8XXX%XTX||^^^||XXXXT|^^.   ^^TT||^.^    ,          .JXXXT||T^                 .T||||,|Y|^^:::^^
  ^TT+cc^.J............|cT%%%%%%%%T%X%8,:7%%%%8%%%%8c,|%X%|%YYT||::||8%%%%^::..    J|^^^  ^ ..  .       ::8%8X|:::.                   :_X88Y^^::^...  
   _ ....^^Jxo,.........^YX87%%%%LJ%%%%%%%%8T%%%%T%T%%X|T^^.^^^^^..^^T%7TT::::.   .J%o,.    .:cc:   ...  :JX||^:^.            _._..:.:7JTT^:. .._:   .
,  ^...,...T7%%%c,Jo__88L,|8T||||TT%%c:T%%T%%%%X%|,XL|^^...,...... ...TT|:::::,.T_8%8XT,::...7T  ._J_:....^||^:,,,,:,_,,,,:|XTT.^ ^^ .__,::,,:YT^     
7XxJxoL,..|J||XXL|T%%8%%%%XT7J|||T^:^|^:L|TTT7XXTX%XY|:^:::L%L,............^||X|X8X%X%XL::::.:...x%XT^:.   ^_JX8XY^:J8XT^::,|:.   .,LJ7TT^^^^. .     c
:|||^^T%%|7:::|||%XTT%%8|||TX||||^:^::J|X|:,,|||||T|||||:|:7%%L,........_XxXX8%XT||7T%|::::::::,|Y||:::::.,|X7T^^:||T^::::|^:^  ..^TT:::^       _::^  
^|^||||,^^^...^^^^:|7||T888||7|,...^:_7T.||,JXTT|||||X|||7||8%L|^.....:J%8%%XX%TT^^:^||::::::^|Y|||:^.  .:^..^.:|,|T:,|8XY|::::|^^     _.  .,,,||,.:. 
.^^.^|TT|:..........^^^^^^TT%Y||L,.:|T|||TTTY|J|||Y||7TX|^^^^TTT^..,,cXXX8%TT||:^..^^TTT||||:|XX|||||.::^,  ._,XXT|:7TTT^||T^^^.  .    .,cXTTTT^^^ ..:
 .......^^:....^Yx|__:....,..^^^|7xx^T^:^..:^|T||7YX8X|T|:.:.....:JX8XXXXY^^:^^ .     .^^^^^:|XL::::^. .     ^^^^^:::::^^^ ..  ._,,:..^T^^   .___::T|,
:o___,^TT^::,,,,....^^........+7T%87|J,,...........^^TT|:.::|L,..^TTTT^^::::,,,... ..,,___Jx7Y|::::...,,c.   ._,c::,..    ...,.^TcL|.      .^T_||:|TTT
.^77TTT:::^^TTXc...:_,.__.....::8%%X:7T|,,..,_,J8888L_.^^:|%%%%8Xc.....__8L:^|c,JX::8%%XT7T::|X||JX|xAYT:.JJAY^^..._..  .,T...  J7L,.  .J:,cT__||,T|::
,J_,:||X8oc__.^^:|o_77%%VX....,XXX%X:..TXcc|T|T%%%%TTT||x8oYT|^^::.,,.X%%MTT:^^|,:|^TTXL:^::^^^.::::::,^. __,.,xXY^^..__Tc::TYxXX7X|,,7TTTTT^^^TT,,:^^
,JT,|T^:|^^TTTTccc_^T^^^:|__,J|7^|%|:^...T^TXX:^TTT^:.^TTT^^^^:J|:....:%XT,::.,888T||X%T:::^._:..:^.... ..^^:^^^.....7T^.,_,c.,J8T|L|::..  .:TTT^___,,
:TT^^T^::^^^::xL,.^T^::::xL777T::T^^:::::::::^:::::::..::::::::^^.:::^^^^^^:^^TTT^^^^^^::::^^T^:^^..:....:xxxocxT.... .,JXc|||:J%|||::_,,,:+c:YTTT^^::
::::.::::::_::^:^::7:::::^^^::::::::::::::::::::::,:::::::::::::::.:,::::::.:,::::::::::,::::.,:::::::::,::,:::,.::^.:_:^^:^^^^:||||:TT^^^.::,::::::::
|T|||||||^7:^:^^^^:^^:^|T|^^^|:::^||^::::T^^^^^^|:L||:|T|T:T^:||^|,^:|:TTTT:|^^::^^::^^^^^^^^:^^:^:^^:::L:^^T^:^:^|^^c:Y|LXT7|J|||T|L^|T7||T|T|^:::|^:
J^^^^^^^^^|:|:::::::.::.:^:::^^^:^::^:::::::::.:^:::^T^^^^|^^^^^T||^:^:::.|::::.:.....::,::::::^^:::^^:..:^:^^:^^::^:^^::^:LT|^J||,|L.^^T^:||||:::^::,
:.._:..,,c||:|^T^:^^:^:,^L:J::..:^,:.:^..:,.^T::^J:,,::_:L.c:,.....^^.,:T:.:::^::J::T^::^^^_:,:::^^::.|..........,^,,:|::,T|:,:XJ8LTL.:.:^|:|:J:_c|^^:
c::|LL|.L|^^.^..,.,...^::^^T^J,:J|c:T::T7^^:.^J.^:.^T.^_T:c:,c|_|:_cL:%^_J:,^,.::..:......::^^^^....^:::::^::::,|||||JL7|T,T|.JJT%L|L::^....^^^LT^^::^
,JTJ,L|,,J:::,.,LL|:,:,:,,|::7::|T^_7JT:|:,:7|J:||,:L:.J.||^TL|TT|:TL.T.T^7:^|,c^JJJ:_,.:.._...,,:J|::|||^^|^:J^^L^:^^|L|Y7:T|8XXTL|L:|.J_:|Lc....:..,
L:^JL:TYL7:7J^,^^^^^T:^^^T^^|^^,_L.,^J:.^:LL,^.^|^TL,8^^J^X,^T|^_.,::...^....^:^.:^^_^|J^J_7|:|,T|||:JT||^:^:_,..,^..,.......^JJTTL^L:|:.J|^|^^^J|^||^
:TJTT|:c7||L,J^.:,.:LJ::,J:,|,.T:||:,J:JTcX:7|,J|:T|TAL_|_|||:LJ|:L,cL,,.|.|c:L.7T:T|::^:7|:TJ|T^T:^.L^^|.:.||L.LJ.:,J:...,.c.J7X|L,T,7|.7|,TL,.|_,^|,
7^^^L||L^^JJL7L:%%:JJ|:|L|_%|J.^^L||TT:|^^^||T|T,^TTc%TJJ%,YLLXTJ%^TT8%XX|X|L|LX|8J|^L^Lc:T^T^^::::::^:.^:^:T7^:|^Jc7J:J:|LJ|7TTXJX%_%X||TJ,L|%JTX||TL
:,:|T_T_..|^||T:|Y^7|T^:||T|,._,.|^...:J..::|^7::...:T:T|:T^|^||TT.T||:7:|L.T||T,|7|:|..:,,7L,.:_:.,||...,|:..::,.^.,:^|:^TT|LT||TT|TTT|T:T|TT|T|T^|J.
^:||:||TT|||J|,LT^.^||.||||T,,7||T:|:,|L.:|:|c||^,::|L|T^^|.^:T|....^^^^7|^^|||||||T:L|^,||Y|TJ|T,Tc||:||^|J|||,|:,7||,||||^|^|^:|^^.:.^^:.^^.^^^^^^|:
^__L7|7c7T,L|^JL:.,.^|:T^XL|T||TTX||J|_|,|T^TJL_,Jc,|,^...::............^:_.^..:^.^^|T|.%|8J7|cJTT|JT|||^||T_||L:JT^|JJ||.^.^:,._^L..._..............:
_X7:c|L.XTX||:7|:_%::|:J,TJ|JJ:|.|TTT|J^T|:.,|%c|J,%cT..J|JXL...:|,..._T..8:J|,_L:,J||L.,LT7|^:TTL7^T^L|.7|J^:||%^TL:x_|^.,.._%JX8T..,7:._8|LJo,JcJ:JL
7|T.^^^.^T|:.^^T::T::|:TL.7|^7^^.^^L^T7:||L.XT8|J|LL%T,XJ|,J||LJJT|T,,J|..J,LTL7TJ|^^|L.T77|^.^T......^..T^^.^^||:|LJ7XT.7L|L77T|J||%T|J:7XXL%|XJ|T^X%
%:._cc...........:.....^^..^^^.......:T||||:||J^J|L^T|%|||T|||TcJ7|J|L:T..JT7T|^8||:.^.....:o,........_,:......^^.^^^7|..|cL^^^^XT8%7^T%JJTTX|J|TT%^%X
L,.JJ:.._X::..,,|L.,,.,.,..._,J|,,,|L^7:7||:|||.|||,T|L:J||^|^_7T|J|%|||:,|||,|:8:|_o:|,_.:JXT,,._,:__87X,,c.._L..,,:.:,:|L^.:J_J:TcL_T|||L%L^^7|X::TT
TT:T%|XTT|JY|XXTXLJXX,T|8LL77|||L%L|T7T^|XTT^^^:^^L^:T^:7^^^^:7^7^^^LY|^_XT|XXT^JJ|8XLT:||J%%T%T||X7X8%T8T%8|J7L:,%L,|7|,|L^X|8|XJT^^J|^^^TT^:^^J7:,^:
|X:X||%7||||XX%||XXX7TTJXXX:|XXX|XL^,_,:7X:.....:J|L.............._:^^|,||||X|^,|,^YT7||Y|7TJ|X||X|X|T||T||L||JL|7J||JTXT||_YT|^.^^..||...|L,.....T%|.
|L_X|L|XX|JJXX8X_%YLYX|88XX_|XXXTX::XXXJX8L,,,,:c7X:_,JL_,..Jc.:,cJYJ|XXJLL|X:XLJL:|,X|JLYT|T7J^T,JT^T|J||LTX||L|TX8||||L_|TX^...,c..J|.c:Y|LJ,::|XJ|x
|TJT%XTXJ_%%XJXJ8%J87XJX%8TJ88X%XJ:T8X%7J%_8X8LX%T%^88%L%%:.%%c8%|%L|%8%%XJXL,%|JL^|XLX8XT^.:88:JX8|....^^.T|J%:^T|%J|TJ_7LJT:J8:%L7LL|JJ_|%XJ|L:cTLXJ
X%7JJ^TT7XX%T8TXT8|T7J8TT%_%T8T%|X:T78Yc8L8%%%JJT8%J%X%T%X:,%%X8J%J%%8%X%8XL:|X%8%.JTLXTX8Y:J8T:8%T.......:^^:LT.:TL..^%8YXXT:JT||%XL%LJ%X_|TXX^J||^TX
%L_XJ.JX|TJT^T^T^T^.^JT||L7TJX|T^T:%|X^^^TX%TXTT|%X8TXTX|LJXT8JXTTJXTX|8|XJ^^^%J%T.JTL8JX8^:XJ^:%XL.:Lc:...:88%:_,....JTY^XXJTYXX|X|X%|TLJ%^||T.J||.J7
`,
  `aaaaaaaaadddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffffffdddddddddddddaaaaaaaaaadddddddddddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaafbbbbdddaaaaaaaaaaffbbffddaa
aaaaaadddfffbbffaaaaaaaaaaaaaaaaaaaaaaaaaaaaffbfffffffdddddddddddddddddddddddddddddddddddddddddddaaaddddddaaaaaaaaaaaaaaafbbbbfddddaaaaaaaaffbbdddddda
aaaaaaafffbbbbbbbffaaaaaaaaaaaaaaaaaaaaaaaaaafbbbbbbbfddddddddffffffffddddddddffdddddddddddddddddddddddddddaaaaaaaaaaaaafffffddaaaaaaaaddffffdddddaaaa
aaaaaaaaafffffffffffaaaaaaaaaaaaaaaaaaaaaaadfdddfffffffdddddddddffffffddddddddbfffddddddddddddddddddddddddddddddddddaadddffddaaaaaaaaaddffdddddaaaaaaa
aaaaaaaaaadffffffdddaaaaaaaaaaaaaaaaaaaaaaadbbffbbbbbbbdddddddddddbbbbbddddddddddddfffffddddddddddddddaaaaaaaaaaaaaafbbbfdddddddddddffbffddddaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadffbbbbbddddbbbbbbbbbbbffddddaaaddbbbbddddddddddddffffddddddddddddddaaaaaaaaaaaaaadfffbdddddddddadfffbddddaaaaaaaaadf
fffffffffffaaaaaaaaaaaaaaaaaaaaafbbbbbbbbbddddbbbbbbbfffffdddddaaffbbbbddddddddddddddddffffddddddddaaaaaaaaaaaaaaffffbfddddaaaaaaaaaaaaaaaaaaaaaaadbfb
bbbbbbaaddaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbdddffffbbbdddddaaaaaaffbbbbfffddddddddddddffffffddddaaaaaaaaaaaaaaadffffffddaaaaaaaaaaaaaaaaaaaaaaaaaaddffb
baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbdfffdddbffddaaaaaaaaadbbbbbbbbddddddddddddfffffddaaaaaaaaaddddaaaaddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaddfff
faaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafbbbbbbbbbdddddddaaddddaaaaadddddddddbbfbffddddddddddffffddddddddddddddddddaaaaadddddaaaaaaaaaaaaaaaaaaddaaddddddddddd
daaaaaaaaaaaaaaaaaaaaaaaadddddddddffbbbbfddddddddddddddddddbbffddddddddffffddddaaaafffddddaaaaaaaaaaaaaaaaaaaaaddddddddddddaaaaaaaaaaaaaaaaddddddddddd
adddaaaaaaaaaaaaaaaaaaaaffbbbbffffddddddddddddddddbdddfbffffffffddddddfffffddaaaaaaadddddaaaaaaaaaaaaaaaaaaffffddddaaaaaaaaaaaaaaaaaaaadddddddddddddaa
aaaaaadddafaaaaaaaaaaaaaffbbbbbbbbfbbbbfddbbbbbbbbbbfddbbbffffdddddddbbbbbdddaaaaaaddaaaaaaaaaaaaaaaaaaaaafbbfddddaaaaaaaaaaaaaaaaaaaaadffffddddaaaaaa
aaaaaaaaaaaffbdaaaaaaaaaaffffbbbbbbbbbbbbbbbbbbbbfbbbbffddaaaaaaaaaaafbbfdddddaaaaafbfdaaaaaaaddaaaaaaaaaaffdddddaaaaaaaaaaaaaaaaaaaaaddddddaaaadaaaaa
aaaaaaaaaaadfbbbfdffffbbbffffffffffbbfadbbbbbbbbfffffdddaaaaaaaaaaaaaaddddddddddddbbbbffddaaaddddaaffdaaaaaaaaaaaaaaafddaaaddddaaaaaaaadddddddddaaaaaa
fffffffdaaaaddfffffbbbbbbbbfffffdddddddddddddfffffbffdddaaafffaaaaaaaaaaaaaaaffffffbbbffaaaaaaaaafbffddaaaaadfffffaafffdddddddaaaaaaffffdddddaaaaaaaaa
addddddffffaaaaddffffbbbffffffddddddddddddddddddddfffdddddddbbfdaaaaaaaadfffffbffddddfdddddddddddddddddddaadfffddddddddddddddaaaaaadddddaaaaaaaaaaaaaa
aaaddddddddaaaaaaaaddddffbbffffdddaaacceeeeffffddddddffdddddbbfddaaaaaafbbbbbfbdddaaaddddddddddddddddaaaaaaaaaaadfdddddbffdddddddaaaaaaaaaaaaaadddaaaa
aaaaaaddddaaaaaaaaaaaaaaaadffffffdaaeeeeeedfffddddddddffdddddddddaaaddffffffddddaaaaaadddddddddddddddaaaaaaaaaddffdddddddddddaaaaaaaaaaadddddddddaaaaa
aaaaaaaaaaaaaaaaddddddaaaaaaaaaaafffeeeeaaaaaadddddfffffddaaaaaaaaffffffffdddaaaaaaaaaaaaaaaadffaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddaaaaaaaaaaaddddddd
ddddddddddddddddaaaaaaaaaaaaaaaddfffffeeaaaaaaaaaaaaaffddddddfaaaadddddddddddddaaaaaaadddddddddddddaaaaadaaaaaaadddddaaaaaaaaaaafffdaaaaaaaaafffdddddd
aadffffdddddddddaaaaddaadaaaaaaaffffddddddaaadddbbbbbfaaaaabbbbbfdaaaaaddbfdddffffaabbbbdddddddddddddffddddddddaaaaaaaaaaaaaaaaaaaceeeeaaaaadddddddddd
dddddddfffffdddaadffffffffaaaaaccfbfdaaccccddddbbbbbdddddffffdddddaaaafbbbfdddddddddddffdddddaaaaaaaaaaaaaaddaadffaaaaaafdaaaddddddddddfffdddddddddddd
ddddddddddddddddddfdddddddddddddddffddaaaaadffaaffdddaaddddaaaafddaaaaabbffaaaabbbdddffddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddddcceeeeaaaaaaaaaaaaaddd
dddddddddddddddfdaaaaaaaafffffddddddddddddddddddddddddaaaaaaaaaaaaaaaaaaaaaaaadddddddddddaaaadddddaaaaaaaaddddddddaaaaaaddddddddceeeeeeaaaaaaaaddddddd
dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddaaaaaaaaaaaa
accceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeffffaaaaaeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeccccceeeeeeeeeeeeeeeeeee
eeecceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeccceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeefaaaaeeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeecaaaeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeeeeeeeccceeeeeeeeeeeeeeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeccccccffeeeeeeeeeeeeeeee
eeeeeeeeeeeeeeeecceeeeeeceececaaaaeeeeeeeeeeeeeeeeeeeceecccccccccceeecccccceccccccceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeceeeecccccccceecccecccceeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
eeeeeeeeeceeeeeeeeeeeeeeecceeeeeeceeeeeeeeeeeeeeeccceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeececceeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
ecceeeeeeeceeeeeeeceeeeeeeceeeeeeeecceceeeeeeecceeecccaaeeeeeeeeeeeeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeceeeeeeeeeeeeecccceeeeeeeeceeeccccceec
ceeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeccceccccceeeeeeeeeeecccceeeeeeeecceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeceecccceccccccccccacc
caaeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeecaceeeeeceeeeeeeeecceeeeeeeeccceeeceeeeeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeccccceecccccceceeecacc
ceeeeeeeecaaaaaaacaeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeeeeeecceeeeeeeeeeceeeeeeeeeeecceeeeeeeecccceeeeeeeeeeeeeeeeceeeeececcceeeeeccceeeeeeeee
eeeeccccceeeecccccccccceccceeeeeccceeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeecceeeeeeeeeeceecccceeeeccccceecccccccccccccceeceeeeeeeceeececcceeceeeeeeeeeeeeeeee
eeecccccceeeecccecccccccccceeeccccceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeceeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeecceeeeeeeeeeeeeeeeeeeeeeeeeecee
eeeeecccceecccccccccccecccceecccccaeeeccccceeeeeccceeeeeeeeeeeeeeecccecccccccecccceecceccceeeeeeeecceeeeeeeeceeeeecccccceeeeeeeeeeeeeeeeeeeecceeeeecee
ecccccccccccccccccccccccccccccccccacccccccccccccccceccceccaacccccccccccccccccccecceeccccceeeecceccceeeeeeeeeeeceeeeceeeeeeccceececcccccccceccccceccccc
ccecceeccccceccccccccccccceccccccceccccccccccccccccccccccceecccccccccccccccceeccccacccccccceeceecccaaaaaaaaaaeceeeeeeeecccccceeceeeecccccceeeccacceeee
cccccaeeeecceeeeeeeeeeeeeccccceceeeccceeeecccccceccccccccccccccceeccccecccceeeccceeccecccceeccaacccaaeeeeeeeccceeeeeeecccecccccccccccceeecceeeeecceeee
`,
)

export const SNAKE_STILL = still(
  ['#646474', '#f5a2f1', '#c16a79', '#7877cb', '#db75cd', '#80508a', '#ae5dab', '#aaa6f3', '#6056a1'],
  String.raw`.^.^:..^........^......:,......^|.........|^....^|.......^.^....:.....|^....^:...............|:....7^................^7^.....^.....:|...........^.....
.:::^..:....::::|^::::.|::^^^::|::..:::...T:.::.::...:..:|::::::T:..:^:|:::::^,:::::^:^:..::::.::::|:.:.:....:...::::|^:...:|::.:.::T.:::..::::^|:::::
...^^.......::^:L:::^:|^::..:^^^....::...:^...::^^.......::^....:|:::::^^:^:::^::^::.:::..:^:^^^.:_^:............^...^:....:^:.::.:^^::^::.^....:|::::
..:............^:::::::::....::^..........,......^:......:^:....::.::^.|:....^^.^:.........:^....^^..............:..^^:....^:......:L............^^...
.^^........::..:,..:::^:.:::::::..:::::::::^....:.^.......::....:::::.::::..:.......::::.:^^:::...:::............:..::..::::^::....:^:..........:^::::
..:T............^:..:..:::::...:c..:.....:::......::......_^...::^::..T:..:.^:.:...........:^:...:^^:...............:::..:::::......^::.........:J::::
....:............^.....::::::::T::........:,:.:...:......:^....:::.:..:.....:^............:..:::....:.....................:..^^....::,...::::.::^^::::
:::.^:::..::..:::::::.:^:..::.:^.::::.::.:|::.:...L::.::::.:.::::...:^:.:...:....::..:::.:::::^::::::.......::::::::..::.:::|:::..::|:::::::..__,_,..:
.:..:.....:....:^:.:::..::...^::..:.:::::.:L:....:......^:............|:.....^...^::.......:.^:...:^......:::^::::::.:......^::...::^::::__o8%%%%XX%L,
.:..:..::.::..:::::::^:.::...::::.:.:::::::::.:...:....:.^:.....:...:.:::....^:..:::.::...::.:....T::.....::::::.:::.::.....^::...__o88%%%%8XTT|TTTTT%
...:..................:........^............^.....:....:.:.,...........::...................^:................................^._8%%%%%%TTT|||^^^^^T|X
...:.................:::........^:...............:^...::::^....::....^:^......:.::.::...:...:....:^....::....:......:.._,oXo,._8%%%%X||T||:^^...::..|8
..^.................:.:^.......::...............:...:_Jo%%%c,..::......:.......:.:::::::...^......:.....:............_%8%%8%T_8%%XTT^^^^^......::...J%
..^:...................:,......:^...............^.._J%%%TTT%%_........^^......^...:.........:................^......J%%%TTT^:%%8%||:_o88MT^.:..:J::.J%
...:................:..:.....:.::::.::...........:J%%T|^^^T||7X,.......::...................::::..^::.:..........^..8%%%||:.J8%8||_8%%8T,,|:^^:||^_J%%
.:.::.......:.:^...:^.:^^..:::.:::^:::.........._%%Y|^.::..^XXJ7c.:::^::^...::^..^:..:.....^.^..:.:J:.::.:.......:..%%%%||. %%TX|J%%%TJ8XXYc|,__J88%T|
...^.................:::...::::^..::::........_8%T|^........^|||||,..::^....................:......^................%%X|||::%XX|_8%||XXTT|||7%%%%TT|^.
...:....................:.:..::::..........:.J8T|^^.::.::::..^|T|||:..:.......:.............:.:...:.....::::::.:::..7XX|||::%%8X7|,XXXY|||||||||^^^...
...^..................^:^:.::^:^.:.......::_8%T^^.^^^::::..:...T|T|YY,..:...:.:..:.....:..::^:.:...::...:..:::...::..TXXXXL788%XX8%XX||||^:||T|:J^:..:
....:.... ............:........::.........J%T|^...:.............^^|||||,......................:...................... ||X||:8%88%XT|,|T^^:^^|:::^:....
...............................:........J8%T^..............,..... ^|||T||,.....................,.......................|XTY:%%%%X|T|T,^^:::::,.,:_...,
......... ............:......:::....:._8%%T......:.................^^|T||||c,................^.........................^J|%|%%%TT^||%T^::::.:::::...::
..............................:^::::_J%MT^.:..::.:.........:...:.....^^T|JX7XL,............::..................::.:.::...|%X|||,_,LXX|....:,|:::::.:::
 .     .. . ....   ......^...:^^:^._8%T^..^..^...... ......^....^....  ^^|||T%%8X_. .......^....   .^..........^.^^^^^^.. TYT|:T7|8%%X|. ^..^^^^^^.^^.
.......... .................J^..:.8%T^....^......................... ....^^|TT%8%%%cc,......:..............................^7||:^|TT%XT|, .^^::..:....
.......... :...............|^:..J8%^..:..::.. ..............:...:......:... ^||||X%X%8Xo,_,...::....:...............::..._,,||J||^|T%XXX|, .::::::....
....................^.....7^^:_8%T^.^...........................:....^:.......^^^7|7TX%%%%8%Xc,,,...^..............,__o8%%%%L^^T|:^|X|X%X|:.^^^.^:..:.
...............:....:....7^:_XTT^.::.............::.::.:.:.:....:.....:...........^^^TT|TTT7XXT8XXX88oxxxoooooo888%%%%%%%8%%Y^.^^|:|||XX8X|. ..:.....:
........................^LJ8%^^..................................................... ^^^^|^T|TTYTTTT7X%88%%%%8%%%%%%8%TTTT|^^^   ^:|||X%|||:  ........
............ ............^T^.................... ........................................ ^^^^^^^^^^T|Y8%TTTYXTTTYTT|||:^^^....... ^^T77|^:: .........
........ ...............................    .... .......................... .................     ^^^^^^^^^^^^^^^^^^      ......:...  ^^^^^ ... ......
........ ................................. ..... ..................   ........................................................... ......  ..... ......
................................................................... ..................................................................................
..........:.. ..................... ...  ......  ................................... .....:................... .................. .....:..............
........................................................................................... ....  ................................................ ...
........................................................................................................ ........................................... .
..     .. ... .   .... ............. ................  . ...... ............. ...  .  .....     . ..     ............. ....... ...................    
............. ............. ............ ..:........................ ............. ...........................................................  ......
........................... .......   ........  .................... ............. .......  ...................................... ...... ....  ......
............. ............. ..... .............. ................... ............. ....... .......................................  ..... ............
........................................................................ ........................................................................ ....
.:...................... ............:.......... ......^.............:.. :....:..^................... ........................:.......................
 ........... . ......... .......... ........................ ........... ........... ............ ... .. ... ....  .. ... ....................... ....
...... ........  . ........    ..... ...... ........... ..........   .... ......  ...  .  ......   .....    ..... ..   .      ...     ....    .... ...
...... ........... .....  .... .................................... ..... ..... ....     .. ............ .. ...  ... ................. .. ... ........
...... ...     ... ....    ... ......... .. ........... ........... .....  ....  ...  .  ............... .    ...... ...........   ..      .. ........
                               ....        .   ...      ...  .. .                            ..  .  ....              ..     .                ......  
`,
  `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhdddddf
fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffebbhhhhhddddiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiebbbbhdddddiiiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiddddffbbbbhdiiiiiiiiiiiiiiigg
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffhhhhdddgbbbgggffffffffffffffffge
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhbedddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaebbdddiiibbbbgffgbbbbfffffffffffbb
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhdiiiiiiidddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbefffffhhhgggbbbbgiiiiiiiiiiieeh
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagbhiiiiiiiiidddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaebbeggaahhdddgbbbggdddddfffgbbhhdi
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiibbiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiieeddiiiibddddbbggdddddiiibbbddiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiehdiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiidddiiiibbbcccggddddiiiiiiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiibhiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigggddffeeeccbhdddiiiiiiiggfffffff
ffffffffffffffffffffffffffffffffffffffffffbbdiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiggggfeeebbddddddfffffffffffffff
ffffffffffffffffffffffffffffffffffffffffbbbdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffgggfeebbbgggccffffffffffffffff
fffffffffffffffffffffffffffffffffffffffbbeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffegebbggfffccffffffffffffffff
fffffffffffffffffffffffffffffffffffffbbefffffffffffffffffffffffffffffffffffddggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagggggggggggggffffffffffffffff
fffffffffffffffffffffffffffffffffffgbegffffffffffffffffffffffffffffffffffffffheeefffffffffffffffffffffffffffffffffffffffffffggffggggeegfffffffffffffff
ffffffffffffffffffffffffffffffffffbbgfffffffffffffffffffffffffffffffffffffffffheeeeeefffffffffffffffffffffffffffffffffffffffffffffggeeggffffffffffffff
fffffffffffffffffffffffffffffffffbeffffffffffffffffffffffffffffffffffffffffffffffeeebbbbggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggggiigggggggfffffffffffff
ffffffffffffffffffffffffffdaaaaeeffffffffffffffffffffffffffffffffffffffffffffffffffggghhhhhhddiiiiiiiiiiiiiiiiiiiiiigggbbbbbdiiiiiiigggeegffffffffffff
fffffffffffffffffffffffffffffdddfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdddddddddhhggggeeeeeeebbbbbbbbhhddffffffffffhhddfffffffffff
fffffffffffffffffffffffffeeddiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiidhhhbbbbbbbbbbbhhggggffffffffffffdeiiiiiiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiddddgggggggggffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
`,
)

export const KRAKEN_STILL = still(
  ['#4e5981', '#f1dee4', '#f17187', '#6095c8', '#cfa5b3', '#965277', '#4474a4', '#fcc17d', '#90b8ea'],
  String.raw`......:::||||||||||7J|XX%XX%%%XXXXXXXXX||XTX|||||||^^|||||||^.....:^^^^^^^^^^:^::^^^::::::^^.:::::::^^^.^.:^|^:::::::::::^^^:::::::...:^:::::::::::::^
:::::||||||||||||||||||T%XX7X%XXX%XXXXX||YTX|||||||||^^|||||:::..:^^::::::..:::......:::::^::.:::^^::.. ...:|::::::::::::::::::::::...:::::::::::::::|
^|||||||||T||||||||||||X%X%888TX8%88%%XX|XXXTTJ||||||:^^^::..^:::^::::^^.....::........^..^^..::^.....  ..::^^:::^:::::::^:::^^::...::.....^^^^^^^^:^^
:||||||||||||||L||X|X|XX%%XX%%XX%%XX%%%XXXXX|||||||||::::..........^::::::.::::::::.:..........:........:::::::::::::::::::::::::::::.... ...::^^:.::.
|^^::|||::^^::|,X|XX%XXTXX%%X8X8X%XXX7%XXXYT||X|||:^||||:::^.. .....:::::::::::::::::.......:::::.::::::::^:::.....:::::::::::::::::::....  .....:::..
|::||||:::^^^|YXXXXX%X%X%8X|J%%T|,%%%88XXXXLXJ7Y^^^^^^^^^::::...::::::::::::::::::::::.^..:::.:::::::::^.   .^::......:::::::::::::::::.......::::::..
^|^^^^^^^:..:||XXXXX8X%%%%||X8%%%%8|^^T||TTTT^^.....^..  ..::::::::::::::::::^..^^:.......:::::::::::..       ........::::::...::::.....:::::::......:
:|:.....::|^:||XXXJ|JT%%%%X%%%%%%%%|:::||XL,:...:.,.... ...|||||||:::::||:::::::::::.. .:::::::::::.:....  ......:..::::::::::::..^..:::::::::::...:::
:::::||||||||||TTXX7TXXX%%%8T|TXT%%8Xc_||X||::::|^||:....::|^||||::::::^^^^:^^^::^::.. ...^^^.^^^^::^....:::::......:::::^^:...........^::::^^:::::::^
^^^^:|||^||||||,|TTTXXXX%%%%%88%%%X%%88XXXXY||||||:^^^:::|||||||:^::::::::::::::::::.........    .^^::::^::::::::::.::::::::::::..:::::::::^^:::::::::
:|::^:||:||||||T||||XTYTT||8%%8%8%|T%%8X|TTY|||||||::::^^^:^||^^:::::::::::::::::::::::...::......:::::::::::::::::...::.:.:::^...^:^^::::::::::::::::
^^::::|||||^^|||||||||||||||X%XXX%XXXXX||L||||||^^^^||:...:::^::::::^^::::^:::^::^:::::::::::.:::::^^...::.::^:::::.......::::........::::::::::::::::
::::::||||:..^||||||_|||||X8X%XXXX|||XX||YY|||^...:^||^^:::^^::::::::::::::::..........:::::::::::....::::....:::::..................::::::::::.::::::
^^:^^|||^^::::|^^^TJJ|||XTT7T7XXYTTT7YJ||::|||::....^^:::::::::::::::::^^^..      ..:::::::::::::::..:::.....:::.:.....::::.......:::::::::::::.::::::
.^^^^^^:::||^||,,:||T|||XTT^:..^^^^^^^^^^^^^^^:..........:::::::::::::...::... ..::::::::::::::::::::::.....:.::::........:.:::::::::::::::::::::.....
.:..::.:||J|:||||||JJ|||T^:J::,:|L||:..:||Lc|||:|:||::||||:|:::^||:::::...........^^::::::^T::::::::^:^..^.:^^::::.......:^^^^^.^:^::::^:::^^^^   . ..
::::::::^^|||||||||||||||||||||||||||^^||||||^|||:||||||:::::::::::::::::..........:::^^^.::::::::::::..:....:.....::::::::::::::::::::::....    .....
::^:::^::::^^^^||||||^^:|||||||||||||||||||||^|||:^^^:|::::::::::::::::::::::::::::.....  ..:::^...:::::::...:...:::::::::::::::::::::,,.  .     .....
:^:::::^^^....:||||||||||||||||||||||||||||||:|^^:^^:^^|:::|:^::::::^^:^^:::::::::::.......::::...:^::::^::::^::::^:^::::::^::^:^:|,|7T|:.............
:::^^.   . ...^^^|::|||||||:|::|||||||||::...::..^:..:::::::::::::::::.    ..  ..:.... .........:......::::::.::.:::::::::::.::_xX%,,^^:....:.:...:...
:.......   ....::^:::|||||||||||::.:^:||::::::.........::::..:::::::.      ..   ................:......::..:::::::::::::::::::J8%%%%|:::^..:::::::::::
:.:::::..... ..::::::::::|:^^||::::::^^::::......:::::::.....::::::...  ...:.......... ..   ....:........:::::::::::::::::::::X%%%%%||,.J^.:::::::::::
::::::::::.. ..::::||::::::::||||||||..^::::.:::.:|:::::::::......    . ....:::::....  .......... .:............:::::::::::::J8%%%%XL|:.::..::::::::::
:^^^:^^^^^^:.....^|^^:^:^^^^TT^^^L8%%8X,^^..  .:^:^^^::^^^..........    ..::::^::^^..     ...:::......:...:..:...^^:^^^::^^^:88%%%%LT^^....^:::^^^:^^^
:::::::::::::::::::::::::::::|::_%T:J7%X:... .....^^::::::::::::::.,:::::::::::::::........:::::::::::..:::::::::::::::::::_8%8%%%T||:....::::::::::::
|J|||:||||X||||||||||||||||TTXXc%%%TX77XL:,:::7|||::c|||||TYc||||||||c||||||||X||x||^T||||||||T|T||||||||TT||||||||||T||||X8%%%%%|X|T:.:::|||||||||||L
|T|||Y||||||||TT||TTY||||||XTXXX8XXX%%|XT^|TTT7T||||||||||TTT|TT||||||||7T||TT||||||||TT||JT|||||||7||||TX|||||||TT||7|||8%%%%%%%X%|T:.^::|X|X|T|TTTT|
^::||||||Y|||XA|,||||||||||_XXXY8%T|||JX|:||_,||XX8|_,_|||,:^||||_||X|c|,_,||||||||||x||XX_|||||||::,:||||XX|_|||:|:^|||J%%%%%%%8X||::.:^||XX|XL_|||||
T|||TTT||||||||||T7T7TTT|||XXXX,,L||T^88^:|,T||||||||TTT|TTTT|||T||||||||T||TTTT7TT|:|||||||TTXXc7TT|^::|||||T|T%||TT|%8X%%%%%%%%X||:,|^:||||||T7||TTT
T7T7TX|,,|:||||||,,|8XT7X%888XXL|||TTJ%%::T%TXc|T88|L__,,|,|,|,,,__|J|||XX8XX|L,|||:::||__|XTTTTTJooc,:::||||||,|YTT||7%8%%%%%%%%L|,88L_:T|%%%8L_||||T
|||||||XT%XXTXTX||||||||YTX8%%888%XTJ%8|.:|8^|J||||XT||J|TTTTT||||||||||||J|TTTT|TTTTTTY|||||||J%%%7%|TT%TTT77||||^:||TTTTT%%%%%%%%%TT^:^||YY||TT7T%T%
:|^||||,|8TTTTT%%8c_,||||||8%888X8L_%%T^:||x88____,,|||||||||||__|J|T|TXXX88,__,|||||||||||_JcJ%%T7TJY:|,,||||^:^:^:__|8%8V|^7%%%TX8MM8|^||||||_|Y7TXT
xX7TT|||T||||||||Y|||TT%%%%%%%X8TT_8%X|..|||7TTTTT||T|7TTTT|||||||||||||||||TTT|T%XXXTTTTT|||^%%%|TTT:||%|%TX|xx|c7T|||%88o8cX8%XJ%8%%8||XXcTT|||^||||
X8|||||||||||||||||JJ|||TTXTTT8%XL8%8T:.:|||||J|||Y||||J|||,||XXXX,,LL||||J|||L||J||||||||JJA|%%%LYJJ|||X|||JJ|||T||T7J7TTT|J%%8X|TTTTT||||||||^|||||^
|7XXTXXXX|__,||XXXX|XTTT%TTTTX%TT8%%T^.:|YXX|XX|XXXXXY|TTTT|||||||TTXTT|XYXXXXL,_,|||XX|T|||||%8%T|T|TTTXX|||||,||_,|X88L,:|8%8X|||,,,,::_||||,_,|||^J
|||||T|||||||||||||||||||||||||_%%8T^..:||||||||||||||||||||||||||||||||||||T|TT|||||,,___,||:T8%X:^|||||||||T||T||||X%%%%X8%%%8|^|%%8X::T|T|T||||^:88
|___,|||AXYT%T%%%%88X___L|TTTT8%%8T^...^||_,,|AYTTTT%TTTX88c____||||||||||T|||||_XXTTT|XXT%%TX|X%%8,^^|||||||T||||__8T%YTX888%%%8o_%%8|::||||||T^^J%8%
TTT|||T|T|||T|T|XX||XT%X%%%T8%%%%|^.::J|T%Y|||||||||T|J||||T|T|7X%%%%%888XXX|TT||||^:||7|||7T|||XX%Jc:AX|X||888X%T||J|JTTX%%88%8%%%%%%88o8____|J_8%%8T
|7||||||||||||||||T|T|T|,X8%%%8%L,,,__X7_,^T|||||||||||||||T|||T|||Y|TTTXXXX888L__|||||||||||||:TT%%XX,,TTTT|X|X|X%%%88X_L|TXX8%X8%XXXX8XTT%XT_J8%%%L|
8888,__________,_____o88%%%%8%8XX%TT%%8X%%%%oooo__,_|||||||||||||_|XTT||||||TT|%8%%%%8c__,||||||:^T|X%88%oo7T||||||XX%%X8%%%8X%X7|T%XX|77YT|:J8%T|TT||
|||||X|7T|||TYTTT||TXYY|XTT%X|XTTTTTTX|||T|XT|7TT|TTXYT%XXXXXTTT|||||||||||||||||||X||XX|7%8XXX88ooX|X%T|T||||||||||X||TTXX%%%88%8%8XX8XX8X|TTT||_||||
TJTT|Y|T|TJXXXXLLLJJX|TTT|XX|XTTTXX|T|7|||TT|TJ|||T|T|XTTTT8888XJ||||T||||||||T||JJ||T|T||77||TLJXXT7|TT%XXx|||||T|||J|||||X7T%XX|X7TTXXT||XX|TT||T%X8
_|||XX|T|||||X|T%|TTX%XX8XXXXXTT|||||||||||||||,|X|TT|^||||||||TY7TTXxc,,,:|||||||||||||||_,XXTTT|||||||TTT7X%%XX,,||||||TYX||T|||||XTYXXXT||||||||TY|
||||||||||||||||T||||||T7X%88XXX8%888X%XXXXTTTTT|||||^^:||||||||||||||XXXXTT8X8XXX8X8XXXXT||||||^|^:||||||||7X7XX8X%%8888,XXXLLX8X8XXXX|J|||||||||||||
||||||:|:|||||||||||||,|T%%8XXX8888X%8888%_,|||||||:^:::::||||||||||||||||T||X%8X%%7T%%%88X_||||T^::J||||||||T|TXXXXXX7%XX88888%8%%8%%%%8X_T||||||||||
,___|||::^||||||||||||||TXX88%T%8%TT%TTTXXX%%%%88_,,::::::||||||||||||||_J|YTTT||7|||XX||7%%%%8c_,|:||||||||||T|XXXXX|XXX8X%%XXX7TTXXXT%%%%%%8c_||||||
TJXX7TT%X%88X8888XX888X%%%XXYT|XXTTTTT7XY|X|||TXXTXT%X88ox,,,_____,|X|TTT||^|||||||||||||T|JT||XTX%%88o,________,X888%TTXT,,|JX7YT,,XXTTTXXXX%XX%%X88L
`,
  `aaaaaaaaaaaaaaaaaaaaidddiiiiiiiiiiiiiiiddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaadiiiiiiiiiiiiiiiddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaddiiiiiiiiiiiiiiiiddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaadddddddddiiiiiiiiiiiiiiiiiiiiggggggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaddddiiiiiiiiibbbeeeeeeiiiiiddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaadddddiiiiiiiiibbbeeeeeiiiiiiiidddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaadddddiiiiiiiibbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaadddddddiiiiibbbbbbbbggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaadddddddiiibeeeeebbiiiidddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaadddddddiiiiiiiiiiiiiiiiiiiiggggggggggggggggggggggggggggggggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaddddddddiiiiiiiiiiiiiddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaadiiiiiiiiiiddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaadddiiiiiggggddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaddddddddddddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaadddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaadddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffffaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffffffffffaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccfffffffaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccffffffaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccfffffaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeffaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafcccccccffffffaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafeeaiibefaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafeccccccfffffffaaaaaaaaaaaa
aggggggggggggggggggggggggggggdddeeiddddbffggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggcccccccfffffffffgggggggggggg
gggggggggggggggggggggggggggggdddiiiiiiieefgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggccccccccccffffffaaggggggggggg
ggggggggggggggdggggggggggggggdddiidddddefffgggggggdgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggfcccccccccfffffffggggggggggggg
ggggggggggggggggggggggggggggdddddeeeefbbffffggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggeeccccccccccfffffffggggggggggggg
ggggggggggggggggggggdddddddiiiiiiffffbbefffefddggddddddddgggggggggggggggddddddddggggggggggggdddddbeeeaaaaaaaaaaggggggggcccccccccccffcccffgggdddddggggg
ggggggggggddddddddgggggggggdddddddddebeffaaeaagggggggggggggggggggggggggggggggggggdddddddgggggggeeeeeeeadddddddggggggggffffffccccccccffffaaagggggggdddd
aaaaaaagggggdddddddddggggggdddddddddbbfffgggiiddddddggggggggggggggggggggggiiddddggggggggggggggfeeeddbeaaddggggggggggggghbeffffcccffccccfaaaaaaaggggddd
ddddgggggggggggggggggggiiiiiiidddddbbeffaaaagggggggggggddddggggggggggggggggggggggggddddddgggggccbffffaagggddggggggggggfchhhhffccccchhhhfgggggdgggggggg
gdddggggggggggggggggggggggggggiiddeeefffaaaggggggggggggggggddggggggggggggggggggggggggggggggdddccbeggggggggggggggggggggfffffffccccffffffffggggggggggggg
gggddddddgggggggggggdddddddddddddeeefffaagggggggggggggggggggggggggggggggggggggggggggggggggggggcceeggggggggggggggggggggccffffccccfffffffffgggggggggggge
gggggggggggggggggggggggggggggggebbbfffaaaaaaaaaaagggggggggggggggggggggggggggggggggggggggdddgggfccefaaaaaaaaaaggggggggeebbeeebbbcfffccccffgggggggggggee
ggggggggggggddddddddddddddddddbbbbfffffaaaggggdddddddddddiiiddddggggggggggggggggggggggggggddddffccefaaaaaaaaagggggddiiiddddiiiiiiiibbbfffaaaaaaaaaebbb
dddgggggggggggggggggggddddddbbbbbfffffffggggggggggggggggggggggggdddddddddddddddggggggggggggggggfffbeeadddddddddddddgggggggdddiiiiiiiiiiiiidddddddbbbbc
ggggggggggggggggggggggggeebbbbbeeddddeeeeaaaaaaaaaaaaaaaaaagggggggggggggddddddddddggggggggggggggfffeeeeeggggggggggddiiiiiddddddddiiddddddddddddebbbbff
ddddddddddddddddddddddbbbbbbiiiddddddddddddiddddddddgggggggggggggggggdgggggggggdddddddddddgggggggffffebbbiddgggggggggddddiiiiiiddddddddddddggebbeggggg
gggggggggggggggdddggddddddddddddddddddddgggggggggggggggiddddddddgggggggggggggggggggdddddddddddddddddddiddgggggggggggggggdddiiiiiiiiiiddddddddddggggggg
ggggggggggggdddddddddddddddddddddddddddggggggggggggggggggggdddddddggggggggggggggggggggggggggggggddddddddddddddggggggggggggggdddddddddddddddddggggggddd
ddddddddgggggggggggggdddddddddddddddgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggddddddgggggggggggggggggdddddddggggggggggg
ggggggggggggggggggggggggddddddddddddddddddddddddggggggggggggggggggggggggggggddddddddddddddgggggggggggggggggggggggdddddddddddddddddiiidddddgggggggggggg
ggggggggggggggggggggggggdddddddiiiidiiiiiiiddgggggggggggggggggggggggggggggggggdddddddiiiiiiiggggggggggggggggggggggggdddddddddiiiiiiiiiiiiiiggggggggggg
gggggggggggggggggggggggggddddddddddddddddddddddddddggggggggggggggggggggggggggggggggggggggggdddddddggggggggggggggggggggddddddddddddddddddddddddddgggggg
gggggggdddddddddddddddddddddddddddddddddddddggggggggdddddddddddddddggggggggggggggggggggggggggggggddddddgdddddddddddddiddddddddddddddddddddddddddiiiiii
`,
)

export const FOREST_STILL = still(
  ['#304e74', '#cdfcfe', '#45bdbf', '#8b77ce', '#4392a2', '#74b8c9', '#595695', '#366e88', '#75eeea'],
  String.raw`.. . ..... .... .........:.::....:..:.....^.::::.^^7%JX||:|TT:|JX::TTccT||||c||||||TXX|T|c%,,7%%8%o_Y,:,..... .  .+TT%%|...,.. .^........:,. ^T::7^:|,
.:.. .......... .... ::.:..^^:::.,::|:::::..:J:|:..:::^T^^:|T,:^^:||,|T|,T8_T|,:TT8XX7X88LT%%||T7%|7Jc|M8L.:.... ...^7%|:,,Tc..:. ...:..:JL..|^:7::|Y^
.^....:........ .....^:.....:^|::|:|X::L|:...T:T:.::::.T....^^^^:,JY|T^TT8%8%XT%%%8%%XX%%X78J||||L:^^||:.:.^.... .. . .^||^^^^::. ...:..:^::^^:JT::,.^
.^ ...:..:..... :.....:......:|::|::|:^T7^........:^.:.^ ........^TXXX_,:|T%8|TTY||YTTT%|TT||TT%88||::|^||::..:. .. .  ..^::::::: .. :..^.::.:^::^:X.:
:^....  ::......::....:::...::|:._L:^:::::.:::.....L.|.. .......... ^TTT|Y||:|:...^^::..^||::T|^T%|||||::7||||,: .. . .:. :^:::..... :  ^:^.:.::^.:..,
:^ ...  :J.... .:..:..:::....^^::^T::::.::.::::::.::.|: .:......... .:. . ..^|T|::::,:^T,:,|^T|:^::J8__,T||8||%L..:.. .:..:. ||,:....:  :^...,|^ .:.:L
|. .:...:J,:.. .:..::.:,....:::::|||:||:::.:::::::::::. .::..........:... ...^..^TT|_,|oL788Jc,c_::|L_LTT||%L|TT:.:.. .::.::.||L:.::.: :|:..JTX...:..L
|:..:....JL:....::.:|.JL..::||^|||||||||||:||||:|:|||:: .:..::.. ....L::. .  ^L .....^TYV7%8TTM%88X+XTTYT||JX|:X::|,. ..:.|:.JX::.|:..J^::_8X8J_|^..: 
|. .|....JL:.. ,^:.^|.TL..:^^::||||||TT|||.^|||||:|||:: .:...:.......^::: .. ^^.......: :..^^|^.TTT:^....^T^||^J:.T|:...^.|^.|T^|.|.:,T.:_8TJ%_T  :^..
T...|:...JT:.:.:^L..T.Jc:..:|||||X|||JX||L:,||J|||||||: ..  .::..... .^|: ...:L. ....::.^...:|..:.. ..:.::L.^^::||JT||:,|.X:^J:.|,|.|:..JT|J%8T..:|,^^
J:..|....:.:::.:^L::|:X|::|||||||XYXXJXX|X||7XX|||L||^: .:.::.:....  .:^. ...:L...:..:,.:..::|..^.   .. .^L....::^Y||||^||X.:X.:|TL.||.:J|^TT..:^:|^.:
TL..|....:..::...|::|:X|::|||||||X|XXX8XXX,|X|X||^L||:. .|.::::...:..:^:. .. :L...:. :^.. ...|..       .::L.^::,..J^^||_XJ8::X.::||:^L|7X^,^,:^:^.|:^.
7L.:|. ..:..|..::X,:T^%|^:|TJXXX888%8%%%8%%8XXXT|,^|||. .|.::::...:..:^.. ...:L   ^  :^.. ...X.          J|.^Tc,..8::|^J%%%LTT.J:X|L^X8T%|,,c,^:_T:T..
.X.:^:...:.:|.:|::||T:7^^:XXX%X%%%%%%888%%%%88XT||LTL|. :|.::|:::::..X:.. ...:T.  ^  :... ...X..   .     X|TT7HY%,%^||:J^^T|::.J:X%L78TJ%8T^V_c|T.|T  
.8.:^|....::|:|L||||T:||T:X8X8%%%%%%%%%%%%%%%%%%8|TLT^. :|.::^.::::..Y|:. ...:,. .: .:... ...%:.. ...    X^...   ^X:,|TT|,||||.J|8%T|%_8%^..J%T,,|J:..
.J,JLT..:::^X:cL||||J^||L|X%X%%%%%%%%%%%%%%%%%%%%XXXX|..||:^^:::^|....JL. T. cL  :...|L.:.:. ^^.  ... ...8|.   ...L.^%78|7%^||:JX%%..JX^JL JXT8JXJT ..
.JLJLJ..:,::8||L::^.::||L|XX8%%%%%%%%%8%%%%%%%%%%XXXX|..^::.:^.::^....JL. 7..%...:. .:.:. :.  ...  ..... T:. .....^._8|^TXXc|XL.T7T^ T%.  .|^_%%JT.   
 7T_L...:::::|JL...|J:||L|X%%%%%%%%%%%%%%%%%%%%8%X%XX|...::.:.:.::....JL..T.:8...:..:^ .c :.. ...  .....  :......:,.JT|:,^X_^|J8JL. ..   .:..8JM^..  .
 ...T...::.::JT%:|||J|||L|%%%%%%%%%%%%X%%%%%%%%%8X%XX|..:|:.::::::....JL::T.JL...7..|. .^.^....... ...... |......:L:^T|:TcTT:XT78^...    :^..%T^::....
  ...   :.  .^L8:^||7|||T|X%%%%%%%%%%%%%%%%%%%%X%8%XX|..:J|......:....:L::L:JL...^..X..:,.:.. ....  .    .^......^L..::::7%,.X:_%...    ,^ .^  .......
   .  ..::...^^TL^::^^||L|X%%%%%%%%%%%XX%%%%%%%7JXXTT:  .^:..:...:.. .^X:J^:JT......8. _:.|.  . ..  .. ..:,...... ...::::|...T|8^:...  X^.,   ...... .
   .  ..::..:.|^L::::..,T:X%%%%%%%%%%%%7%%8%%%L|X|TT^^  .::..:...|... .T.J^.TL......8. Jc T.. .. .   . .._....... ...|^::|.. ^^Y.. . .._.:L   ::.:....
   ...::.|::::| %:::|..,L:T7X%%%%%%%%%%%,%%%%%|LX|L,c|. .::..:.::J:.. ...J..JL..       8..J.  .... ... ..Y ...... .::|:::L:.  ...  . ..T:J^   ::.::.  
  .  ....^|^^.^ JL^^..^^^.^TTTT%%%%%%%%%%,%%%T7JY|XTT||  ||:.^:^^7:.. ...J..JL     ....X..7.   ..  .   .   .....  ..^|^^^T^:      .    JY    .^^^ ^  :
   .  ....^.... :L^.:::::.::,J|XX%%%%%%%%%LT7^.,::,|Y||. ^  .....^^.. ..     ... .....JL. T.              .. .. . ..^^...:..          ,X     .^.....  
...   ... .:...  ..:|:||::|||J|XX%TXJXXXX%|TX^7|L^||||:. .:..:::::^.....   ...........X...T....... .....  ... ........:::::.      ...xT .  .  .::::..:
   ...    .:...  :||T^||L:|||J||TXXTJXTT|XT|:.7T7T||^^^  .........  .  ..  ..........:Y.........   .....   ....::...::::::::    . ..7^ .     :^^^::...
  .  ....  ...   ::^^:^|L:||TJ|||T|||JT||TX^......T::..  .........    ...  ......................    ...  ....:::..::::^^:::.     ..:...     .::.:.. .
       .. .  .  .::::::.^.^^|||||||||JJ|LY:^:c||:....    ::..:::.....  ..  .............:........ ... ... .....^:..:::::::::.     . :..L     .......  
      . . ...   ..::...:...:::|||||||JJ7^.:.:JJ||:::::  ..:..::::....... .  :::.........:::::....,....... .::.:....::^||||:,.    . .:.:|:.   .......  
  .... .  .:.   :::::...: .::|:||||||JT^...^|XJ||:|||. .:::::^......:.:::.  ^:|:::::.:..:::|::::..:::.::: :||::|:::||||||||L:    ..::::T.    :::::.   
. ^...... ...   ............:^:^||||X^..:.:cXYX||::||.  :^^  ......::..:::  .^^:....:::.::^^:.::...::.... .^^:^^..:^|^^:^^^^^   . .::_X.     :^^^^ .  
.  ...... ....  .....,:+c:|oxx8,,XYXT::::::|%TT,|:||::   ....::::::....:..  ::^....::::.:^.::::::..::.... .:^ ....:^^.^::|::^ ..,o|:_8: ._.  ^......  
..........::...  :.:T.^:Y:::^:^^^L:::::|:,X8T|J||^|^|:. .:.:::::||:::.:.:.   ...:::::|:..:||::^::.:::.::: .^::::^:::::||^^^....J8%||8L::.^:. .|:::....
...........::..   ^^....^^.........^...^^JJ%T|J||:|||:.  ::..:::^^::..::.  ...:::::::^..^|^^:::::..:::::: ..^::^..^^.....,,__.|J8T^|8%:.....  ^^::::..
:.:||:,,.:|||:.  .::.. ..::..   ....:::::|7L||J|||T|T|:  .:..:::::::..::.  ...::::^^^^..^::::::::..:,::|L..|^^^ ..,:||||X8%%%|JX8^:|J%|...,.....:|::..
|:|J|||L:JJJ||:. .||:.. ..7L...........JJ|8:X|J||:|||::. .|::||:::::..::.  .............:::||:|L|:.|J|||Y.....:,,^^^^^^^^TT|_0%^J|_88%L:._L_,....^^^.:
^:|T|||L:|JJ||^. .JJJ|L. .^X|||,,c,,:..:X|7L8X8X||L|L||...|::||JJ|||.:||. .:::,:::::::,,,,,:|||TT^.^TT_____,XYT^      .,|_8TT,,c_%%T|%%,J,.^%,...+,..^
|:|J||YL:|JX||^..:JJJ|T^..:7^J|XX8XXJ|.:X.T%%%%XX|XXXX|:..|||XXXXX||:|||..:|L_,XAXYYYYYYTYYT|||T||7TTTTT___,.     .._,XYT^,_X88%T^^+|%7%7%,..7%_. ^YL,
|:YXX||::J7YYY...^YT7Y..:^::J7X|TXTT7X.^XL:|T7%X8XVXcXT:.:YYYXXXXT|T:YXY:+X8%T:.....:~::.....:.:::.::+^TT,.::...:^:T|::^XX%7XT|::%:+X8%J%X8XTc:|%v..:Y
^.:|^:|:.:|||:...^T||^.:^.^||7|||T||||.:|T,,%XXT||T|T||...^::TTTT||:.:::. .:|TTT||:::::::::::|||::::,::,,TT^.       ^^::,,^^TYYL,..Y^J|7|8^..,:^. .:^.
:.^^::|^.:^||:.  .^TT.T..^:^^:^^^T||:T^:|T:T||7||:|^^^^.. :.:^^^^^^:..^^   ..^^^:^:::^^^^^^^.::::..::^^^TTTTY:,.   ....^^TTc.^^^TTX,,J7T7^ .X^   7^...
:..:::^..:^^:..   ^^^... .:::::::::.::.:^^:.^^:::......  .:.........  ..     ........   .......::...::::.     .^^::.......,^T:_,..^TX77. ^L.^    ... .
.  ..... ......   .... .  L.:::.....::.:,:...:::.......  ... .......  ..       ..................  ......  ....   ^^:.::^|T,,.^T8, .,Y.   ^     ....  
   ..               .     .::::::.....:.. . ..^.^.^^^     .  .....     .      ........  .:::....    ^  .    ....         ^^TT^^^%,..|T.       .....   
    ....  ..     .          .........^. .... ^^.. ..           ...                 ...   ......         . ..... .    ......     :T..|^.  ..   ..      
                  .   .   ...:c........ ... ... .. ..                                   ........           ..            ....    ^:.^:.   ^           
`,
  `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccceeeeeeeechhhfffeeeeeeeeeeeecccccccbfeefbbiffeeggggaaaaaaaaeeeiieaaaaaaaaaaaaaaaaaaaaaaeeeeeeee
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggggaaachhhhhhhhhhhhhhhhhhhhhheeeeeefffffhhffffffbiiccieeeeeeefeeiiggggggggggggefeeeeeeaaaaaaaaaaaaeeaaeeeeeeeee
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadaacggaaaaachhhhhhhhhhhhhhhhhhheeeeeeiiiiffffffbbffiiiiicccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheeeeeaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccceeeefffeeeeeeeeeffeeeeeeccceeegggeeeggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeaaeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhfeeeeeeeehhhhhhhhhhhhhhdeeeceeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaae
gggaaaaaadaaaaaaaaaaaaaaaaaaaaaaaaehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheeeeeeeeeeeefffeeeeddeieaaaaaaaaaaaaaaeeeaaaaaaaaaaaaeeeeaaaac
gggaaaaaadggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggaaeeeeeecccccccccchhhcceeeeebfeeeeaaaaaaaaaaaageeeaaaaaaaaaaaicchhhhhhc
ggaaaaaaadggaaaaaaaaaaeeaaaaaaaaaeeeeeeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhcggggaaaaaaaaaaaaeeeeiieefiiiccceeeeeefffhchhhhhhhhhhhhhddhhhhhhheegggbcbccehhhhh
gggaaaaaaddhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhceeeaaaaaaaeeeeehceeaaaaaeeagggeaeaaaeaaeicciieeeeeaa
ggaaeaaaadggggaaagaaeaceaaaaaaaeeeeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaagaaaaaaaaaaaaaaeaaaaaaaaaaaaaaaeeeeeeeeeeeeachhhhhhhhhhhhhhfhciieaaaeeea
dgggggaaaaaaaaaaagggehchhhhhhhhhhfffffffffeeeefffhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgaaaaaaaeaaaaaaeaaaaaaaaaaaaaaaaaaaacceeeeeeeaadaaeeeaggggdeeeeaaaaaehhh
ggggggaaaaaaaaaaagggeechhhhhhhhhhffffffffffeeefffhhhhhhhhhhhhhhhhhhhhhhhhhhhhhdaaaaaaaaaaaaaaeaaaaaaaaaaaaaaeeeeaachhheeccihhdaaaeeegggcchhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhdggehihhhhhhffffbbbbbbbbbbbfffeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaagggggggghhhhhhhcaaaaaaaaaaadeeeeffhhchhhhciiiegggeeeeegdicdeeeeeeeeeeeaa
adaaaaaaaaaaaaaehhhhchchhhfffffbbbbbbbbbbbbbbbbffeeeeeaaaeaaaaaaaaaaagggaaaaaagaaaaaaaaaaaaaachhhhhhhhhhhhhhhhfffffhheeceeeeegachcciedeebieeeeeeeeeeee
adaeegaaaaaaeaachhhhhhhhhhfffbbbbbbbbbbbbbbbbbbbiffeeeaaaaaaaaaaaaaaagggaaaaaagaaaaaaaaaaaaaaiaaaaaaaaaaadhhhhhhhhchhccceegggggieiiceddiigggcccceeihhh
hdgeeeaaaaaachechhhhhhhhhhfffbbbbbbbbbbbbbbbbbbbiffffeaaaaaaaaaaaeaaaaeeaaeaaggggggaaeeaaaaaaaaaaaaaaaaaadhhhhhhhhchhicccccggggcciihhffhdggcceiccceeaa
addccdaaaaaachhchhhhhhhhfeffbbbbbbbbbbibbbbbbbbbiiifffaaaaaaaaaaaaaaaaccaacaadaaaaaaaaaaaaaaaaaaaaaaaaaaaggaaaaaaaaaaiggccddhffhhihhhhdaaaaehhiiccaaaa
aaaecaaaaaaaaaeiaaaaeeeefefbbbbbbbbbbbbibbbbbbbbiiiffeaaaaaaaaaaaaaaaaccaacaadaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccgeeeddggciicaaaaaaaaaaaiiihhhhhh
hhhhhhhhhhhhhhhihhhhhheefeibbbbbbbbbbbfbbbbbbbbiiiiffeaaaeeaaaaaaaaaaaccaaeagdaaaggaeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeaagggccgggdefbhhhhhhhhhhhhiehhhhhhh
hhhhhhhhhhhhhhhihhhhhhhhhhfbbbbbbbbbbbffbbbbbbbffffffeaaaeeaaaaaaaaaaaacaaaagggaaaaacaaaeaaaaaaaaaaaaaaaaaaaaaaaaaeaaaaaagfhhdgfbhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhheeeeeeeeeeeffbbbbbbbbbbbfbbbbbbbeffffeeeeaaaaaaaaaaaaaaacaeeagggaaaaacaaeeaeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggggbhhhhhhhchhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhchhhhhhhhhfffbbbbbbbbbbfbfbbbbbefeeeeaaaaaaaaaaaaeaaaaaaachhggaaaaaaiaachhhhhhhhhhhhhhhhhcaaaaaaaaaaaggggggaaaafaaaaaaaeeebbbbaaaaaaaa
aaaaaaaaaeaaaaaachhhhhhhhhhfffbbbbbbbbbbfibbbbeeffeeeehhhhhhhhhhhchhhhhhhcaaggaaaaaaaaaiaaeaaaaaaaaaaaaaaccaaaaaaaaaaggggggggggggggggggggihhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhffbbbbbbbbbffbbffffhfeeeeeeeehhhhhhhhhhhhhhhhhgggggggaaaacaacaaaaaaaaaaaaaaaaaaaaaaaaaaggggggggggggggggggffffffaaaaaaaaa
aaaaaaaaaaaaaaaaacaaaaaaaaaaaffffbbbbbbbbbfeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeaacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeefffffffffeeehhechhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaehhhhfeeefffffffffeehhhheeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhceeeeeeeeeeeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheeeeaaaacchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhccceeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaehhhhhhhhhhhcaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeaaaaacccceeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacchhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhfffffffefhhhhhhhhieeeeeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhieeeihhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhheehhhhhhhhhhhhhhhhccceeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheiieeiihhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheccceeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffhhcichhiihhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcceeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeaaaaaaaaaaaeeeeciiiiefiieeecbeaaafaaaaaaaaaaa
aaeeeeeehhccchhhhhhhhhhhhheeaaaaaaaaaaaeceihcccceeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeehhceeeeaaaaaaeeeeeaaaaaeeefffhhheiibbhhhbeeaaaaaaaaa
aaeeeeeeeeeeeeeaaaeeeeeaaaecceeeeeeeeaaaccccccccchhhccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhfffffeehhhhhhhhhhcccehhhfibffiicfeaaieaaaeehhh
hhhccccchhccceeaaaccceeaaaaeeeeeecccceaachhcccccccccccchhhhhhcccccceeeeeaaaeeeffffeeeeeeeeeeeeeeeeeeeeeeeffeaaaaaaaaeeeeeeeecciieeheeicicieehhcchhhcch
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccccccaacehhccccccccccchhhceeeccccceeeeehhccieeaaaaaaaaaaaaaaaaaaaaaaeeecchhhhhhhhhceeeeccccccchhchheccccciccehhieaaac
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhceeeeeeeeeeeeeeeeeeeeeeeeeeefeaaaaaaaaaaeeeeeeeeeeeeaeeccccchhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheehhhheefeeffeeeehfhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhffffaaafaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeehheihhhhfhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhfhhhieaaeehhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhchhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
`,
)

export const KOI_STILL = still(
  ['#2f7179', '#f5e5ee', '#c48b78', '#71aadb', '#41a58e', '#f2c598', '#6e7d84', '#90a0a8', '#bad0d5'],
  String.raw`7^. ..^,,.^....^....^. .^.TT^^::::|||8%XXX|^^^....::T..^.:. ...:^^...^:..^7|L:..:.............:.:^..^^:.,^^......:^^JX8%T^T .J%8%88o8XX^J::^^...^.   .
...:.:.::.:^..:T::::::...:::::^^^|||J%TTXX||_,,.:.:::^:..:::..:.....:.:.:^:::..:...::::::::.::^:.::.:..^..::.^.:..:J%%T...._8%%%%%%%%X|J||.:.:^......:
........::::.....:......^^.......|^^^7^J7|XX%X%X,.::::....... .....:|^:.:^^........^:^:.........:L::. .....:....::J%%%:....J%%%TTT%X%X%|||.......^.. .
::::.....:::::^..:.......:.........:.:::.X8%XX%T||..^.:....... ...........^.....:.:::............^....:^......:..|X%TJ|::::8%TT^|||XX|||||xxXXc,......
::|:....::^^:...^^^:^.......:::..:...^^.J888X8X|^^..::.^.........^.....:.......^....:...............::....^..^J:|8%8T,T||L8%%XL,^|cXLTT^XXX%%XXXX,....
.........^^.....,.^...^..:..:...........^%%XXX|7|:...:.:::........ .T::::.^.......^...........,..:............J||T%%7TJX,T%TT7%8X%%VYJLJXXX%%XXXJ|.::.
............:^.^^..^^.........::..^^.....^%J|T||^.  ..........................................^c::..^....,:..^:7ccY%X,JJ:^..7%8%8TT__%%%%%,8%XXT||...:
cJ|:..^^:.:T::.^:^. ^:..:^::::...^:^..^^^.^^^^^::..........^:.^:::.^..|:^.:..::..:^:..::.:..:.:L:^..:....:::^... .:.:_7%L,,:L_J%8:.7%%%%%%8%XX|||^ ..:
^^::.....:^..:....J:.......::::...:::::.............:..::::::....J:...|:.^...:...:........^............:Y:::......::::TT%%LT|7^J%:^8%%%%%%%T|||T^. ..:
:::...:.::::..:::::^|:::^..:^:...:::::::.^:::.:::.:::_,||:^::..^...:::::.........:........_.......:::::.::.:.... .:.:||||X%%L::^^^.7T88%8M%T^^^  ...::
.....:..::.....:....^::.:T^......^..::....^:..:^.....:^T^^:T:.:..:^..^^:J.....^.:::..,:^..:^:..:..:::::.^....::....:|||||T|^TX|::...^TT7M^....  ....^:
:..::...:|::.:.....::...::.:.....,..::::::.....::.:..::^:.^....:^^.....::.....^.......::....::...:::::..|::..:.::.:,,|:||___JXT^::^:::..:..........::.
...:....:...^^..........:...._:..^^|:::....:...::..:...........:......:..:.^.............::,,::J,|:...:::::.....J:J%XX,8%%%%%T_.     ...:::^....::....
...^...^.^..:T:::..........^.7^:c^.^:......^.........:.:.:.^^..^..:^.....^^^..,...  .....:T^^^TTT:::.^^::::...:^^^%%X8%%%%%T::.     ..:::::::.........
...:......:.^::..::.:..:....:::.....:.::...:.:.::........:..::::::.^^....::...........:..^^::.::^:^...:::^.:^Y^^:^7T%%%%%X|,Jc.. .. ..:_,:^.......::^:
::....^::.^::::::::.^.::..::::....,,::...^.:::^::..^_XcX,,..:,::7|:..:::^^.........^.::...|^...:^^.:J:::.::^^^::::^|8%%%T|XT|.:,....:^:^T..,..:.....  
.............:^..^..:..:::::::...T::::.......:.... :%XX8L^..:||||:....... ...^...::..:..:7^:::::.^::..:....:::^::::|8%%T|%X7L.^..... ......^.:.....^..
..........:........:..:::.::::...:::::......:,_...:|%88888888888T^....^.:........^^^....T|::^:...:.^.^^..,:.:^:::,,|%%X|::^.....:.......^^.:..^:.....:
.:...^::.........::....:^..^:^...^|,^:....:L7TT,_,8%%%%%%%%%%%%T|.........:.:.:..:^:.:^:^^^^...:.:.:.::.|^:::::::%XT%%X,....:|:.:...::::..............
:..^...........  .::|:.:........::|^:___,,^^^TX88%%%8%%TTTT^^^.... ......^^........:::,..:x,:.....:..^.....:....^TT|8|XX^..::.... ..  . ...,^........,
:.:^........ ....:.....^::..:..:^::::^TYX%888M%TTT^^^:,|JxL . ...  ..........^..._::|:::::J^:......._,,,.^.^..:^.:_88,^^......::......:...:T::.....:..
..:...:...:........^^......::.:..:......:%%%LJX88,.  :XTJX|...... ..........^:T..^::^^:.::7:.::.::::_,::...:.::.:J%88%_...::.............:::L.:^^^::,,
..........^.........:.::,,,_,.:,,,::::..:X%L..7YVT....7%XXT..... ....:......:::.::::^^:,..:....,^T|||::..:^...::J%T|^T7L,:::.:...TL^:::.^^::^^........
.^.....:..|....:::^^^..|||^^^..^^^^^^^^.,%Y.:........^.^^^^.^^....... .^:7|:::...^...,:^..:.::^^.^^^T:..^^.^^^^^TT^^...^:::^^::..^..^....^:.^^^.:.....
........^^^..::::::...:|^::.::.:.:::::..^T^...........:......:..... .....^^:::..:::.^^....,T::.:::::....:...:...:::...::::.........::...........:.....
........::...::::::::.||,:::..::.T......:..,:....::.....::..:...:..,,...:..^^.,.:......::||::::|||^:..^:.....:::::::...:^:......:...,..:.::,L::.:..::.
...^......^....:...^^.:::....^..:T.^:^^....^^^^::...^^^^^^.....:. ....:.:.^..^^.^::^:|^^|:^^...^^^^.^.^..:.^..^^:,^::...:...... . .^^^^^..^YL,..^....^
...^^^.......,,:......:.....:x:.:.........:..:.:^::....:...::.......:.^^:...:.:::^^^^:^^.^..::....... ..:.^:..:......:^......^...:..:::...:.^.. ....^.
._::...  ...:^|c..:L...::..:|T^,::......:..:.::::,::...,,:::Y:.__:......:..,........::.:....::::::._.............,.,.::,.....:.,:...::........,.:.....
..................^T^.......|::.................:%%8%88XTL...:.7^..........::.:............:^:^::^:.............^..J||,T:.:::T^....::^T....:..^......^
^^....::^..^..^:..::^....::^^^:^^^..^^:^^^...:_J8TXXX%%8X.::^^^::.:^:.::.......^. :::^.:...^:^|::::.:.::::.^..::..::|T||::||::.:..||T::..^:^^.^^:... .
.:.::.......::.....:::::.^:...::...:.:.......^T^7L^^TT%%X:::^::^....:::..::^:......:....,.....^:....^::..:.:::.:..:.^^:|:..^:....:^^^:::..:^:.^..:...:
.....::.,.::::::.::::::..............:.......:...^...:^%L....:..:::::^^..............^::..............:.:T^^^:::....:J:|^:..:..::::,..^^.:....:.......
::::::.^:^||::::.^:::::.:::J:....^::::^:.:::.:|:^:....^^^:.::::..^.::::.:..::^^...:::::::.^::::::::^^:^.,::::J^:.^^^:|::::.::^:^..^.:|::^^:::.^::....^
.^^:.:^^.:^^::^,..:^....:...^^^......:.....^..:^..:......  ..............:...:..............:^^..:....::L.::^^.......:.^..:^:::...:.:^^..^......::::..
.........:...:.^.:::..:...:::.......:.............^.............::.::..,:..:^|:^.............. ::.........^:......:^:^:...:::::..............::..:::..
...:......:J...^^........:8L_o,::...::...:,..............:..^::.:....:^^^.:|::.......:::: .. ...^_^.....:..:...^:::,:^:..:^..:....:......JXc:^,_,_:^^,
........^^:.....::.___,,oo8%%%8c.::..^^...^^:.......:..:J::::..:...:.:^..::^.:.::::..:....:......^:.. ^::...:_.....^:::.....:.......:.::.^^J8%%%%%8c|X
,..,..::::^^...:,_J%%XX%%%%%%%%7.:........::^^.........^7^:^^.......::,.:::::::^^^|.....::.:^......^:..^^:..:.^^...:.....:||::.::^^....__J%TTXT%%%88X|
^J^^....:.:....:J%%%%XXT%%%%%%%%.........:.....:..:...:J:^:........,:...^^:.^^.....J^:..:|||::.::..:^^................^.::|L:::......_%%X8JXc%XX%8%%8|
:......::.:.^..:JX%X%XX||X%%%%^..............::^:::.^..:..:..::.:..^.^..::::..:...::.:.::||::::.^^..:::...:........:...::|TT^:...:^_7TTTT%X%LJXXXX%%XL
.^^:.::^.::....:XX7XXXXTYTT7^^::.^^:..:..:^^.::^|:^:.:^^.^..:L::^:..::::^^^.^^^::|^:.:^:^^:T^.:^^::^^::^T^:.:..:::::::^^:^^:.::.....T^.^|%X8XXX77|X%%L
.....::...:|:...^YXY||||:.^,_,,,...:............:..............::::..^^.:........::...................:::....:.......::......:.::::::...^JX%T|||||8YT 
::.:^....:|:^:..^^Y||||||^J8X8X||,.^^^^.....,::::L...........:,J^^:^.........::.....:..:..^^...:::::......:..........:.::.::::........:.::TY||||^..T..
:....:..^^:::...::..^^^^.J%XXX%||T .....:..:TT|:^^..........:^|7T^..::..::..^c:|^:.:_...:..^..::^::::_,:::.:...:..::::^^^..:.:...::::.:::^..^^.  ..   
^....^..::.....,:,T:..  .:XYTXX||,....:...^:::^:..^....^.....::^:...,.. ....:|TT^.^:.^:..:^^..:::^.^.TT|::::::.:::.......:L.......:::..T^.....     . .
^^::.::.^^:..::|T||:....:..JTT||^  .::::..........::..^T....^.......^^.....^^::......^.........:...::^^:T:^^^^::.................... ......... .:::. .
`,
  `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiibgggggffffffeeeeeeeaaaaaaaaaaaa
aaaaaaaaaaaaaaaeeaaaaaaaaaaaaaaaaaaaaeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbgggaaafffffffeeeeeeeaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeiieaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeaaaaaaaaaaaaaaaibbiggaaacfffcccceeeeeeeaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaibhhhhgggfffcccccceeeeeeeeeeeeeaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahibbhghhhhbffffgggcccccaeeeeeeeeeeaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeaaaaaaaaaaaaaaaaaaeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggghibighihhbiiiiiiiiihhfeeeeeeeeeeeaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggiihhhgggggiibbhhhhbbbbbeeeeeeeeaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaghbihhhhhibbgghbbbbbbbbeeeeeeeaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeaaaaaaaaaaaaagibbbhhhghhggbbbbfbbbeeeeeeaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahiibigggggggibbbbbbhaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhiihgggggghhhigggaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddhgggggggaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaaaaaaaaaaaaaaddddddddddddhaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeeaaaaaaaaaaaaaadddddiiddgggaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddibbhhahhaaaaaaaaahhaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagcccggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddiiihhhhaaaaaaaaaaagaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccfhggggggggaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaaaaaaaaaaaaaaaaaaaaaadiidgddddaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagggggggcccffffffbbbgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccgggcccccfffffbbbbgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddddgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagggggggggibbbbbccccccccgggggaaaaaaaaaaaaaaaaaaaaaaaaaeeeaaaaaaaaaaaaaaaaaaaaaaaddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggcccfbbbbcccccccccccggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadaaaaaaaaaaaaaaaaaaaaaaaaddggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagcfffgfffgggggcccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeaaaaaaaaaaaaaaaaaaaaaddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagcffaacccggggggfcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeaaaaaaaaaaaddggggdaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiibbbbiieaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeddddddddbiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeaaaaaaeeeaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadaadddiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaidaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaabbhbhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccgggggggggg
aaaaaaaaaaaaaaaaaaaaeeeebbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggibbbbbbfccc
aaaaaaaaaaaaaaaaaaeeeeeeibbffbbiaaaaaaaaaaaaaaaaaaaaaaaaeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggcccccccfbbfcc
aeeaaaaaaaaaaaaaeeeeeeeebbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeaaaaaaahffffeeceeeebbccc
aaaaaaaaaaaaaaaaeeeeeeeeeebbbbggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaagggcccgcieeeeeeeeffcc
aaaaaaaaaaaaaaaaeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahgggeeeeeeeeeefffh
aaaaaaaaaaaaaaaaaeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeefcgg
aaaaaaaaaaaaaaaaaaeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahaa
aaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaeeeaaaaaaeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
`,
)

export const HOLE_STILL = still(
  ['#453e7c', '#a7b2d4', '#d86971', '#476ea5', '#e767ba', '#fbc189', '#936394', '#6744ad', '#773873'],
  String.raw`^:.              ^  ^.+::..::|||||||:7               .......:|::::.......        :..:|,||XX|||||::.  ...^^.^_|:|^^.::|:....::|^.:|%||^.  ...^:^       
^:.....   .   ......:.:::::|||||^^:|7:.. .,.      ..+..::::|||||||T:...:..      .J|J|XT|XX%XX|||^.....     .,^^^.::.^:::::::::::||Y||:......:::....   
.......:    ........^:,,|||T||::..^^^::.  ^         .....^|^^^^^^^..    .^     .:7T7||||TT7T|||^L              , ^^.:^:::||:..^,::^T^..:...:::||:     
.....      ..:....  ..^^^||^^:^:::.:..               .....^....:..            .::^^^^||||||||||:..   ..   :         .:^:^^^:. .::|::::....:|||||:...  
^...      .  ..^::.......^|:::::||c:.. :     :        ..  ..:::::.        ..::..   ...^||||||::.... ....             ..^^...  ..:||:::...:|%|X^...^  .
:..         .:::||:...:::.^:|||:|,::..              .  ..:.::^^:.    .:.....^^,. ...::|||||||::.  .......        .,.         ..:,||||::::^|::|:..:.   
           .:||^^^....:::^.:|||||:T..                    .....        ...   .   .::||||||||^^^..     .......:   .^^ .     ^ ..^^^^^::|::::||||:....  .
           ^^:::. ..:::|T^:T||J7|||::     :              ... ..       .     ..   ^||||||||^           ., .^:..J.      .    .       .^^:J|X|XXXX||.....
            ::::....^::.^...||||::|:..                .  .:..:c....  :.     ^.  .:^|||||^.            ...           ....           ..:||||X%%TT|||:::.
         ..:..:^||:...:.....^^^||||||:..            .    .::::^^:... ..      ..:.:^||X||.      .       ..        ...:^           .::||X%X||TX%XXX|:^^:
          :.. ^.::....^..   .::||||||^:^                  .|||:........      ..  ^:||||:..    ..   ..        .......                ^T7%XX||||||||::.:
          ..........      .::::^||||^:.                   .:|^::^^.....           ^^^^:^.   ......:...       ....^^.        ^        .^TTT|^^^^^^^^|..
         ...,:....      ....::::|T|^^.                    .:::,^........          _.:|::....^.:.:||.^       ........     ....        ..^. ^ .^^:..:|::
     .......7^.. ^     .. ..::::^^^.             ....     .7^..   ....:           ..|||^|:^:..:::||::7..  .....  ^c :....^^c         .           ::|||
     :.,..     ... ...T:,....^^:..             ...:7:......:::... .,  .        ..,,||||:^^....:::||,::...::||:.    ...     ...___,,,,..           ^^||
        .::    ,::..J.|^^::...                 .::|LL|XJ::.^^|,::.  .... .   ..:|JJ7|||:......:|||J7|:||L||7T|:,...::.::.,c|||JX%X%T%X,:.      ......^
        .^     ....::::::........         ..  ....:|||||:::::.........::....,,||||||||||,,__,,,,:|^||||||||^:::::,,||::||||,XX7%%%%%8XX8L7.     .::...
             ..:T:|||::...::.::|||c,_   .,,,,:x|,||||||||||||,,T|,||LcLX8888X888888XXXL,,,JX||YX8888888888XXXX|||L||||7|%XX%T^^^^^TT%%%8%8,,  .  .::..
         ....:|^:||||:,..:..:^:||88888,|||,,J|x||XX|XXX8XXX888X8X8XX%%%%T%%%%TTTTTTTT%TTTTTTTT^^TT%%%%%%%%%XX%%%%888888XXX^^^      ^^T%%%%8LL    ..^ ^
         ....:::||||^....   .:||8%X%%%LTT|||XX%XJX%888X%XX8%X8XXYTTT^^^^^  ..::^|||||^::^:..    .^^^|||^^|^:::::.^^T77XXX|:           L%%%%8L,        
  .:.........:||||||:.......:^||||X%8%%L:X%%8TXX88%%%88X%%X%TT^^T^....      .:^:^::^...:.       ..   ^^:::|||::.     ^JXXX,           ^7%%%%%L.       
...::::||:::.^^||X||:....   .:||J8%%%%X%JXXXJX8%%%%%%7TT^^^^    ....:...    .:_|:::..:..   .   .. _.    :|X_|:._       ^|%T%c_.        L%%%%%%L.     .
. ..^^^|||||::|||||,||X..  ..||TX%X%8%X%%XTXXX%T|||||^. 7       ..          .:||^::               ^     :|T||::7       ||: ^7Y8Xo,_,,._L%%%%%%%L.    ^
..::...^T^||:|||TTT7T^,.......:||X%XX7TT%TTT^^^^||T^^                  :.   ^^^^                        ^^^^^^::.      ^|LL    ^TT%%%%%%%%%%%%%%X. .. 
 .::::....^.:|||^^...|XL....__JYTTYTX8XV..^T::.:||::                   ..  ..                            ....:||c.     .|%,:.      ^T%%%%%%%%%%%%|.. .
 .::^||,,:::||::^.:::^,,|cYTTT^^|,X%%%L..T,...::^^:..               ...::..T..                          ,...T^L||,,.    ^T%8__::::c_8%%^ ^^TTTTTT^....
.....^|TT||J|::^T::,|||||T^....^^TT|7^   ..   ^ . ..              ...^::..^:^..           J              .:||^^^%T|:.  .  ^T%%888%%%%T     .....     .
:...:||||J8%XX|X||T|8XXX%|^.         .           .                ..::|||:::^:.           .             ..:|::::::^^:.  ^  .^TTTTTT^    .       .     
  .^||||:||XXXX|||X|7X%X%|:...           .. .,.....                 .^^_|:......     ..            . ...:::|:.:||::..                                 
7  .:T|||:^|||T%%X88X|||T^::...   :.    .. ...:.::..                   ^^..::.:......::..:..c        .::||,^^.:||,..     T:............J.          ...
  :..:||||:^T|XXXX%%8TXXXL|:::..        .  .. ^::...   ....^      . .     .::....J:c:||:||^.      ^...::L||.   ^::::   ...:|:,...:^||::|.        ., ::
....::::|||:|||TTT%%XXX|||||:...        . .:_..^:...:...,.             ...:::.. ..^::^^||||:T..::...:::^^^..     ^^c  .::|||||T^...^^^:^....  ...,..:^
..  .:::||||||XX||T|||||X|||:::..          .^  :...:...         ^  ^  .::.::::. ....:::||||||||L||||,:...........  ..  ..::7c|,,::::..:::::::..::^::::
.:...::|||JJ|Y%%%XXXJ||TX|||:T|:..    .. .........::::.  :            .:::_:||c::::^.::|||JXXXX%XX8XX|:^.::T||::::.  .:::|LL|JXXX|L|^^^T^^^^::||||:||L
.. ....:^J^^^^^^TTTT^^.^^^^.^||:. ..    ..:::.....::...               .:::T||^^^^....::|||TT||T%TT%%%|:...:|||::.::...^^:^|T|XTXT||:..::||:||T|||||XXX
....._......:||::::::.    .::^::..:.......::|:..:::.                ..::^::::::::::::||||X||||||||7T||..::|||::::|::....::^^|||||||^:::||||%||||||TT||
.:|:..:T...:|||^:^^.    ^  .:::::::T|:::::::^:...^..          ^     T^:c_|||||||||:::||X|T||||||||^^7^:..^^^:^..^^^_::,.:|||||||^^^...:^^^|V|c||^^^:||
::|:.....:.:|||,::.          ::...::||:|_T|:.. .:.      .           .xc|T||||||||||:|||||^^^^|^:::..::....L:::..   .:::::||||||:::.       ..:::..::^|^
|||. ..:||||||||^:           ^...|||J||||TT^:...                   .^T|XXX||||L||T||||||^. ....^^:::|::...:|||...  .^:7^.^^^|||:^..    ^   .^^. .:... 
|||.,.:||||||:^^^  .  .      ...:||X|X||^||:......,:               v.|X8%%X|||||||||||::::........::^.  .  ^^^. .  .:|::...^^^^^.          .    .....,
|||:^::||7X||::..            ::::|||||||:^,...::. ..   ...         .,|X%%%X|X||||888X8X|:::,...:..:::..   ..:,..  ..:::c..                 ......   .^
X7|^:|||TT7T^.^.               ^.^||^T^^::.. .^^..,.^.            .|X%TX%7T^^^^|%%%%X%XT||77::^^:::^^ ....::77::.. ...^^.,                  ...     .:
||::^:::^^^.  .                 ..^^....... ....    ..            .^||||||::...^|X77XX||:|||||:::::.... .^||^^^.  :                         .:.     ..
||^^^..^.        ...         .            .  ..       ..            ^^^^^^:.  .^^^^||||^:^^|:^:.T^:...   .^^^^:....                       ..::....  ..
XL:.....         ...                        ....    _      ..        ...         .^^^^....:Y:..  .:,:.    ....^:::..  .                  ..::.........
^::..^.                          :                       .:::..^.....+:.         :....^T...::..:..:T|.         .^:...     ^            7  ..    ..^   
:::.... :         ,                                   .:.:||,,:|:..c..           _.  ..,::::::||||:.        ..  ....                                  
`,
  `aaaaaaaaaaaaaaaaaaaaaagaaaaaaaaaaaaaaggggggggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiihhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddaaaaaaaaaaaaaaaaaaaaaaaaaaagaaaaaaaaaaaaaiiiiiigggggghhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaagggghhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaggaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaghhhaaaaaaa
aaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagaaaaaaaaaaaaahhhhhhaaaaaaaaaaaaaaaa
aaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiigiiiiiiiiiiiiiiiiiiiiiiiihhhhhhhhhhaaaaa
aaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhaaaa
aaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhaaaa
aaaaaaaaaagiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaddddaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiihhhhhhhhhhhhhaaa
aaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaa
aaaaaaaaaaaaggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaahhhhhhhhiiiiiiiiiiiiiiiiiiggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaa
aaaaaaagaaaaaaaaaaaaaagggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaa
aaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigiiiiiiiiiiiiiiiiihhhhhhhhhaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiicccccceeggaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhhhhhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiicccccccccccceegaaaaaaaaaaaa
aaaaaaaaaaaaaaaaggggggiiiiiiiiidddddddddiiigggbbbggggggggggggggggggggeeeeeeeeeeeeeeeeeeeggccccccccccccccccccccccggggggggcccccccgggggffffceggggaaaaaaaa
aaaaaaaaaaaaaaaaaahhhhhhhhhhhhhddddbbbbbbbbbbbbggbbggggggggbbbbbbbbbeeeeeeeeeeeeeeeeeeeeeeecciiiiicccccccccccccccccccccccccgggggggggggfffccciiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiaaadbbbbbbbgggggbbbbbbbbbbbbbbbbbbbbbgggggggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiccccccgggggggggggggfffcceiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiaaaaaadddddbbbbbgbbbbbbbbbbbbbbbbbbbgggggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiicccccccccccccccigfffceeiiiiiiii
aaaaaaaaaaaaaaaaagggaaaaaaaaaaaddbbbbbbbbbbbbbbbbbbbbbhhhhaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiccccciiiiiiiiiiffffeeeaaaaaaa
aaaaaaaahhhhaaaahhhhgggaaaaaadddddddbbbbbbbbbbbbhhhhhhaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiccccciiiiffffffeehaaaaaa
aaaaaaaaaaaaaaaahhgggggaaaaaaaaagbbbbbbbbgggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiccfffffffffeeehhhiii
iaaaaaaaaaaaaaagggggggggaaaaaggggbbbbbbciiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigaaaaaaaiccggggggggggfffffeeeeeeehiiii
iiiiiiiiiiiiiggggggggggggggbbbgggggbbbbiiggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaigiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiighhhaaaaaaaiccccgggggffffiiiiiiiiiiiiiii
iiiiiiihhhhhhggggggggggggggaaaaaaddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhaaaaaaagccffffffcccccccaaaaaaaaaaa
aaaaaaaaahhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaagggggiiiiiiiiiiiiiiiiiii
iiiiiihhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
gggaaaaaaaaahhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaaaaaaaaaaaaaa
aaaaaaaaaaaaaahhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagahaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaahhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaagiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaahhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddbdddddaaaaaaaaaaaaaaaaaaaaaaddddddddaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaahhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaagggggggggggggaaaaaaaaaaaaaaaaaaaaddddddddddddddaaadddddddaaaaaaadddddddddddddddddaaaaaaaaaaah
iiiiiiiiiggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddddddddddddddaaaadddddddddddddddddddddddddaaaaaaaaaaaaaahhhh
iiiiigiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddh
hhhhhhhhaaaaahhhaaaaaaaaaaaaaaaaaaaddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaghhhhhhhhhhhhhhdddddddddddddddddddddddddddddddddddddddddddddaaaaaaaaddddddaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddaaaaaaaaaaaaaaaaaaaaaaaaagghhhhhhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaddddddddddddddddddddddddaaaaaaaaaaaaaaaaaaaa
hhhhhaaaahhhhhhhhaaaaaaaaaaaaaaaaaaddddddddddaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaadddddddddddddddddddddaaaaaaaaaaaaaaaaaaaaa
hhhhhaaaahhhhhhhaaaaaaaaaaaaaaaaaadddddddddddaaaaagaaaaaaaaaaaaaaaagaahhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
hhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaadddddddddddaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddddddddddddddddddaaaaaaaaaaa
hhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
hhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
hhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaigiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaiiiiiiiiiiiiiiiiiiggiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddddddaaaaaaaaaaaaaaaagiiiiigiiiiiiiiiiiiiiiiiiiiiiiiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
`,
)

export const CITY_STILL = still(
  ['#523e7c', '#a7bff7', '#6c7eb9', '#b45cb0', '#d3a499', '#8f6299', '#6a5097', '#9286d6', '#e26ed6'],
  String.raw` ..  ...        ....^^||||||||:::|||||||||TT||7|||TTT||7||||...........::::::::::^......  ..          .. .  .....^....................              . 
......................:^|||T||||||||XXX|||||||X||||||||XX||L:........:^|T|||||L|::..........................................:::........... ...........
............  .............^^^.^^|||TT||||||||7||||||||7|||T^:...........^^^||T^.............      ........................::^^::..:..................
...........................:.::|||||||||||||||||||||||||||^::..............::^^:..............    ...........:..:::.:.::::::::|||||||:::......::::....
:..........................:|||||||||||||||||||||||||||^^^.............::::::::::............. .............:^:.:^^:|_X||,,,||XX88%88XX|||::::::::....
....................::::::::|||||||||||||||^^^^^^|||||::................:::::^^^::...............................:::|JXXX%%%XX%%%%%%%%8X||:^:::::::::.
.....:..........:...........^^^|||||||^^^^^::...:|||||||:........................::............................:.:^:||TTTXX%XX%%%%%%%%%X||::::::::....
.....:..:|JJ||||::::....:...::::::::....:::,|:::||XXXX|X|||LL|||,,,,:,.............^:::::::::...:..........::::::||||||||XX8XX%%%%%%%%XX|^^^^^^^.^....
.:...:::||TT|||||||||||:::::|||||^.......^||||||||TTT||T|||T||||XT||||||::.........::L:|||||||:::.....:::::::::||||||||||XX%%X%%%%%%%X||:.............
.:...|||||XXT|XXXXXXX|||||||||||:|:......::^||J|||YTTTTT|||TTTTT7X|||||^::....:....:.L^^..^^|||||||||:|:||:|||||||||||||||7TTT7TTT%X%X||:............:
...:.||||||||||T||||T|||||||||||^||||,:.:,||||||||||:::::::::::^||||||^:......:......L::..::|||X||||||||||||||||||||||||||||||||||XX%|||:::^:....:....
.....:^^^||||||||||||::|||||||||:|||||||||||||||||||||||||^::||,||^||^:.......::....:^.::::|X|XXXXX|||||||||||||||||||||||^|^^^^^||X8X||::.|:::::::::.
.....:::::::^:^|||||||TTTT||||||||||XX||||T||||||^^:^^^^^::^|::||||:|:^.......:......,:::||XX|X%X%%XX|||c|||||||||||||:^|:,:::::::Y88%88|,_888%__,J:|:
.....::^:::::|||||||X|T||||||||||||||||_||c,||||^:::::::::..^^||||T:|:::.....::c.::..L::|_||XTX%%X%X|||||||||||||||:::::|:,^:..:.::|X|7T7%88%%%%%%%8,:
....::::|||||||||||X8||L|||T||||||||||T|||||||||::^.^....::.::::|^::|:::....::,:::^.^L:|||T|||TYXX%8|||,7T|XTT||||||::::::.::.:::::||X||:^TXXXX%%X88%,
.::::L||||77|||L|XXX7|T|L||JJX|||YT|JJ||||YL|7J|^c^.::...:.:^:^^:..:|||||||:||Lc|X|||L|T|||||c|YX%%XX|||TLT^|^|||L|||||:J|T|||J||:||XXXX||,X%XXJXXXXXL
:::::|||:|||||L|||XX|||||||||J||||||T|T||||||||^::::::......::::::::||||T7|||||||||||LY||J||||||||%X||||:T::::|||||||||,||||||J||||XX88XTTT|TXXXXXX7%%
:::^:||||||X||T|||JX|||||||^|||||||||||||||||||::::^:::|::^:::::::::|||||^^:::|||TJ||XT7|JX|||||||||||||^:||,|||||||||:^||T||||:::|||8%X|^:||^^TTT^^|^
||||:|||||JJ||T||||T|^^^^:::^|T||||||||||||||||:::||||||:::^|::::^::^^:^|:_:||L||||||T|||JXT|||T|L|||^|::.^T^^|||||||^:::^^^^^|,::||TXXT|:.^^:::::::|L
|||^:||||||||||^^:|XJY_,:^..::|T|L_|X,||||T|||||,,Xc,^|::...::|,X|::::::^^|:||^|||||||^:|||||||_|T^^T.::^....:|:YcYX::::::,||,X|_::||TX||:.:::__::::|:
|||::|:||^|:|::T|:|^::..c._,:::::|||J|7T||||T|7|X||Y|:::::...::::::::::::^::||||||||^YT^^X|T%%X%,::.:::::.^:,:|J:Y|::^^::|L|||_|||^^TYX|,:.^|T^|T:^^^^
|_||||||T:T:|::||:||::..:^:::L|||%||J||||^::|||||||||:|:,:::::::::::|:|J::::|||||||::::::||XL%X8T|:::::,,^T^c:JJ^^::::::^:,::^J^|,::|TTT|:T^|^^|:^:::,
|J||||||||_,X,,|7||||:::T,::J||||TL,%X,JX|c,||,^^^|:|:||:::^T|:|:||||||||||||||||||::,.::Y%XT%L%L||:.^.,:.,:::||:_::::..:c|:Y|:::::|||||||..:T::::::|:
|JT||TTYYTT||||TTYTX7|c|%XxYTTTTT||,||::|:%:,||T^:T^T^^^.:.::::T||||YT||||||L|L||7|^:T::^|7XL%%%L||:...c.:::^^||::^^^:.:^L:^:^T^^.^^^^|7|T::.::::_:^|^
||||||||::::|||||||X|::J||||_88%TT7%%%88,|J:||:::::::::^...:T||||||||||_,|||XLX%|7^::::::J||LL,X|||::..:T^::^:|::c:|:::.J:::::|:^:::::|:|:::LT::::::^:
,|||:||:::::|||L|||T|::J||XTT||||8%T7%||7L8|JXY||:||,||:_::|X|T|J||||||||_|TLTL%|||::::|:JXXL%LX|||:::::,:|::|||:,,|||::::,|:||:::,::|||||:||T||::^:::
^||Jc|,^^^^^||||^^^^^.:JL7|||||||%%,X%T|XY7XJ%LX|||||||7|||X%XX77||||T^^:T:^^|,X||||,|:||JX|TTTX|||||:^:T^||^|||:^^^^^^::^T||7Y:::L^^^^T||:|cXTL^:^:^^
:^T||TT,::.:^:^^::^::.:||Jc,||||||TXTJ8XT|J|TTTX||XXXT,||XT%8XL8||||:...::::::||||7TTTTT|T|||||XT||||::^:J^|:^|:|::::::^:^:TTTT|L^||:^::^|TT|LTL|:::^.
^T__:||_L,,.^::::::::::c||7T%M888X8XTT||:|J|L%^X|X%8%%|Y||||XMY%|::JL...:|^c:c|%:||||:::^,|^|||,^|||_:::c:^^::||||||||:^^^:|,_TT^::|:_::^T|:|ccT:_:,,.
7TT_,|,|:||.^::^L::::::^||,___|,|XX88XX%%XX|L_,XX8XX%|||||||%%L8|:..:.:::J|%LL||:7|||:,::,L^|T|:|||||^::::::::|||||||,TT:,:TY%XL|::^^:..:JTTT_.T^^|::.
|77T|XTX||JJ|:||||||^:::TT|XX888X88%%%%%%XXX|77TTTTYT||||||TX%TT^..:..:::LJL,%L||||||||||||||||c,^|XJ:::|:::::|||L|::.^|::|||_,||:L||::^^...^T.|^:TT:|
,_J8%%X8L__||||L|LJX||||8%Y88%%%%8X7%XJ%XX8L8JXXL_L_,||||^||7%L:....:..:_L%8L%||||:|^T|^^|||,%__8A8_J_o:,::::|::^......T:::::7X||:^^^::...:%TT.J::TT:V
^||J_%%J%%|T|||||T7T^^::|||JTTTTTT|T8%%XTX%LM:J||||^TTTTT:||T^^,...JT..:7LTTT%8||J:T:,::^TTT^^||L||||||T,:::::|::......J::XL:T,T:^:^:^,_:.....T|::::::
^|TJTXTJ88X||||||||:^:L:|||||J|X|||8%%%||TT|x:JL||L|||_J|||LLTTL:::::L:::L%%LXX|||||:::Y|:::::||XXJJL||L|L:J|Y||cc+.:..J,:XL:^|||:|||:::::.::.:J|::::|
^^T|,:,TT|||||||_||:..^.^:|^||cT|||TTX|||||||,JX,,,,|||||||||T|T...:L^:::|88LX|c:^||:::..:^:^^||L%%LTX||^^:^^^|L:^^....J|:^^^^^|||,||....,,....|::||^^
,^TT_XL7|T||T||XX||:::L.|:T:||X:|||XX8||||X%888888XX,||||_|||||,...^^:::xL,,,L|T||||:::::::::|||X,L,X|||,:::::|:::::..J|^^^^^^^JT|Y|L:..::,:..:|^|||||
^^J%7777X||_J||XY|JM%HT:8%%||cT||||X8%%XJ8%%%%XXX%%T%%%%%%%%c88%8c,,|xL|7L8TL%8J%%%||T::::::%%%%X,,,8X||||8M8||_:,,::.^7|^_,|^^J8%%|L::::^^^:::J|M%%c|
:|78JcJJX|||J|||||J,|::_|||:|||||||%%XJ||X8L_XX88XXT%%%%%8%%T%%7%%|X|XXXXL|T|%%|8|TX|cL:_,::|||XX%%L%|||,|7|||Y|:^:_,::J||T^||^J||||L::::::,,::J|||_,|
|JX8J%%J8X|||||TT|JY|||7|||||||||||X%XX|||||||J|||||XT%%T||XXX||J||T|TXT%X8XL%%J%||X|XX|TT|||||XL:%:%XX|T||||||T,|^TT::J|,|||_||||L|L__,:_,||:TJ|||||,
T||_^TTTTTT|TTTTTT7TTTTTTTTTT7TTTTTTT||TT,_J_,|T__,7__X7T8YTTT7TTTTTT|TT%LTTT%TT7||T|TTTTT7TTTTTTT%TTTTTTTTTT7TTTT|Y|^T7TTLTTTTTTTTTTTTTTTTT^TTT7TTTTT
:^||^,^7TT||TTTTTTTTTTT^TT||:::::::::|||||T%T7XX%TTTTTTTTTT|,TTT^^^^:^:::____,,TTTT^^T^^^^^^TTTT%,J,JX|||||T|J||^:::::^X:::::::::|T|L::|:_|::::|||TTT^
^7TYx%,XXXT7T||L|||:^.::|:^|^^:|:||||J|||L,,,:T||^^|||T|T^^T|TT::::..^^^J770TT|||7^^^^^^^,_||||TT|%X%%||LT|TT|||^^^:^^::.^TT^^^^^^||T:^^T:::::,:^^:^^:
::|||::^^^^^::^^^:::...:|||||XXXYXXXX||||||^^:^|||,,|:::::::|,,:...:.::::,:,,,::::..:.:.::||||^||||||T|^::::^|||::.....:.:::,,::::::^^:::::^^^^^^:T:::
|YYY|xc:......:+~:++:..::::JYYYYYY||||:::^YY+YX|||XXX|^+:::+YY^||:::|++YYYYT^:|c:|_X|cxcY||::::^^YYYYYY^^::::^|Y|Y|YY^^::::|XX7XY^c:....:^^:++:+:::^^:
YJ|TT|::.......,..::....:.::::::|X%,,_::::^.^^^^^^^^^...:::.:::^^^^^^..:::::::,T^^^^^^::^T|||8|T|^:^^:::::.....:^:^^:^.::.^^^^T^:.,::::.::..^^..:..::.
|^^^^^^::::...::..:::..:^:::::^TTT|7TT^..:,..::...::::::.:...:::...:..:.:.:.:::.:.....:::7||Yxcc|:::::^^^:......::............::^.::::||::.......:..^:
:....::..::..:::::::^.....::::..^::::::::::,::::|::::::^::.:.^:::.....:.:....::..........^||^|YY|^:::...^:......::,::.:.::....::::::::|||::.:_,:.:..::
`,
  `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccchhhhhhhggggggggggggaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccccbbbbbbbbbccggggggggggggg
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccbbbbbbbbhhggggggggggggga
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccbbbbbbbbcccaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccchhhhhhhhhhhhgggggaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccggggggggggggggg
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccgggggccccccaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffffffffaaaaaaaaaaaffffffaaaaaaaaaaaaaaaaaaaaaaaaaahhhhhgggggggggggggggggggggggggggggggghhhggggggggggggggg
ggggggggggggggggggggggdghhggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhhhhhhggccccccccccccggggggggggggggghhbbbcccbbbbccccaaa
aaaaaaaaaaaaaaaaaaaaafffffffffffffffffffffffffffaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffhhhhhhgggggggggggggggggggggggggggggggccccccccbbbbbbbbca
aaaaaaaaaaaaaaaaaaaahgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhhhggggggggggggggggggggggggggggggggcccgggccccccccbbg
gggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggccccchhhgggggggggggggggggggggggggggggggghhhfffhhhhhhhhhhh
aaaaaaaaaaaaaaaaaaaaaaaaaaaaacgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhggggggggggggggggggggggggggggggggdiiiifffffffffiiii
aaaaaaaaaaaaaafffffffffffffaaaaaagggggggggggggggggggggggggggggggggggggggggggggggggggggggghhhhhggggggggggggggggggggggggggggggggggggggghhhgggggggggggggg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhhgggggggggggggg
ggggggggggggggggggghhcffffaaaaaffffffffffffffffffffffffaaaaaaaffccffaaaaaafaaaaaaaaaaaaaaaccccccccgggggggggggggggggggggggggggeccfffffffffaaaaaacgggggg
ggggggggggggggggggggggggggggggggggggggddgggggggggggggggggggggggggggggggggggggggggggggggggggccccccaaaaaaaaaaaaafffffaaaaaaahggggggggggggggggggggggggggg
ggggggggggggggggggggggggggggggggghgggggggggggggggggggggggggggggggggggggggggggggggggggggggggcccccccgggggggggggggggggggggggggggggggggggggggggggggggggggg
ghhggggggggggggggggggggggggggggggggghhcccccdddgggggggggggggggggggggggggggggggggggggggggggghhccccccgggggggggggggggggggggggggggggggggggggggggggggggggggg
gddgggggggggggggggggggggccccccccccccggggggcafffffaaaaaaaaaaaaaaaaaaacccccccgddddgggggggggggcccccccgggggggggggggggggggggggggggggggggggggggggggggggggggg
gggggggggggggggggggggggggggggiiiffiiiiiidgcgggggggggggggggggggggggggggggggggiiiiffffaaaaaccccccccggggggggggggggggggggggggggggggggggggggggggggggggggggg
ggggggggggggggggggggggggggdddccccihcchhhhdhfffffffffffffffffccccccccccggggggdddddggggggggghhhhhccccggggggggggggggggggggggggggggggggggggggggggdddgggggg
gggccccggggggggggggggggggdggggggghhcciffffccdidddggggggggggcccccccccccaaaaaaaaffffffffffffhhccccccgggggggggggggggggggggggggddddfffffffffffffheeefffffa
aafffffffaaaaaaaaaaaaaaaadddgggggghhhhdddgccdddddddddddggfccbbcbcccccaaaaaaaaaafffffffeffffffffffffffffffffffffffffffffffffffeeeffffffffffffffeefffffa
aaffaaccfffaaaaaaaaaaaacgggdddddddddddgggghdddddddddddddggggcccbggggggggggghgggbgggggggggdggggggggggggggggggggggggggggggggggeeeeffffffffffffffeefffffa
fefffffffffaaaaaaaaaaaaaaaaccccccccbbbbbbhhhiffiiiiiifffffffcccccaaaaaaaaeeeeefffffffffffffffffffffffffffffffffffffffffffffffeeeffffffaaacccccafffffff
feeddddddddddgggggggggggcccccbbbbbbbbbbbbbiiddcccccccccccfffhhcccaaaaaaaffeeeeefffffffffffffffffffffffffffffffffffffaaaaaaaffeeeffffffffaaaaacaaaaffff
ffiiiiiiiiifffffffffffffeeeeebbbbbbbhhhhhhhbbcccccbccccccgggccccaaaaaaaaeeeeeeeffffffffffffffeccicccbbbggggggggggggggggggggggeeefffffffaaaaddcagggccah
gggiddddddddddddddddfffffffhcccccccddiihhhhhegcccccccccccgggggggggggggggeeeeeeeffffffffffcccggggdddddgggggggggggggggggggggeegggggggggggggggggghggggggg
gggddddddddddddddddgggeaaaaaaaaegggiiiiddgggggbccccggggggggggggcaaaaaaaaffeeeeefffffffffffffffffffffddddggggggggcccaaaaffffffffffffffaaaaaaaaaaaaaaaaa
aafffffffffffffffffffffaaacggggggggddddddddddghhhhhcccccgggggcccaaaaaaaaffeeeeeeggggggggggggggggdddddddggggggggggggggggggggggggffffffaaaafffaaaaaaffff
fffffffffffffffddddggggggggggghggggddddddddhhbbbbbbbcccccccccccffaaaaaaffffffffffffffffffffffffffffffffffffffffffaaaaaccgggggggddddddaaaaaaaaaaaaaaaaa
aaddddddddddddddddddiiffiiiggffffffiiiiiiiiiiiffiiiibbbbbbbbhiiiiffffffffeeeeeecbbbddddgggggbbbeddddddddddeeefffffffaaafffffffffeeeddaaaaaaaaaaffbbbcg
gggiiiddddddddddddddgggggggggggggggiiiiddhhhhhhhhhhhhhhhhhhhhiiiieeeeeeeeeeeeeeeeffdddddddgggggddiididddddddddddgggddaaddddddggddddddggggggggggddddddd
dddddiidddddddddddddggggdddggggffffiiiidddddddccffffffhhhhdiiiddefffffffeeeeeeeeeffiddddddddddddddddiiifffffffffffffffffffffffffffddddddgggggggddddddd
gggdggggggggggggggddggggdddgggggggggggggggghhhhhhhhhhhhhhhhhhhhhhffffffeeeeeeeefffffffffffffffffffifffffffffffffffffffffffffffffffffffffffffffffffffff
fffffffffffffffffffffffffffffffaaaaaafffffhbbchhhhhhhhhhhhhhhhhdggggggggggeefffffccggggggggggeeeddddddddddddddddggggggggggggggggggdddggggggggggggggcgg
gggggddddddddddddddggggggggggggggggggggggggggggggggggggggggggccaaaaaaaaaffeeffffffffffffffffffffffidiifffffffffffffaaaaaaaaaaaafffffffffffffffffffaaaa
aaffffffffffffffffffaaaaaaaccccccccccccccccggggggggggggggggggcccaaaaaaaaafffffffaaaaaaaaaaaaaaaaffffffffffffffffffaaaaaaaaaaffffffffffaaaaaaaaaaaaffff
ffffffffaaaaaaaffffffaaaaaafffffffffffffafffffffffffffffffffffffffaaafffffffffffffffffffffffffaaafffffffaaaaaaffffffffffffffeeeeffffaaaaaaaafffffaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafhhggggggggggggggggggggggggggggggggggggggggggggggggggggggggggcccgggggggggggggggggggggggggggggggggggggggggggggggggggggg
ggggggggggggggggggggggggggggggggddgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg
gggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggccggggggggggggggggggggggggggggggggggggggggggggggggggggg
`,
)

export const REX_STILL = still(
  ['#74433e', '#fac392', '#fb6a35', '#b9735b', '#d45938', '#fa9659', '#b3503a', '#993229', '#8f5247'],
  String.raw`    ,...       .::....     ^^::^:||||^.||T^...:.:||XX|^...     ...                   :  ^^^^:::.....     .                   ..                       
       ..        .:^::,....:J,L.:|||::^^^^..:|::^^|^^..::...:...^^.:.                     .::^..  :::.. .                  ...... .                   
         .....      ..^^^^:^^LT....^^....   .^^    ...::^T:^^|||::...                      .J..    .^                           ..  ...               
         ..::,.        ..::::|||:::...::.....       .^^^^^:..^^^|:::::.                    ........:...  ...                                          
       ..::||||..........  .,||^^:|LL,^..:||:..   ..,:    ..   ^||||||:..                        ..  ... ....                                         
       .::||||||::^:::,,,::.|||7:J88%L..:|L||,...:|XY^   ..  ..:,:::..:::....        .            ^                                              .    
          ^..^^::::||YTY|:.:|^:.:|%%%L:||X8%X|||JXT^        ...^||||||||||||:..                     ....                      ....                    
                .^^^^^^^^|oX|||XLL%X%LJX8%%%XXX|T^               ^^^^^^^^^^::^                      :...:.                     ......                 
                 .     ^.^T%X||TTX%L8X||X%%%XL.^^.  .   .^.         ....  .                 .         ......                        ...     ..        
           .... ....:.. ..TTXXTL:%%%%%X88XT||,x,,...:     ..         ......                .                     ..           :             ..... ..  
            .::::^^^^.. ...:T|7%LJ%%%%%XXT||^T%8X,...        ..      ..  ....             ..  .   .                                            ...    
                     ....:.:^^:%%8%%%%%8|:|,,:T7XX8Y^.     ...::....:::.........  ..      ....  ..       ...                                          
    ^     ..,,:.        ..:|,,,8%%%%%%%%__T^^.,.||^..........^^^^...^^|||||:.                            .:..                                         
          .^^||,,.:.  ....,J%%%%%%%%%%%%%%8,^^||||||... ....:|:,,,:...^^^^::....     .,...   ......        ...                                        
     ..     .^T%T|:.....:,|8Y8%T%%%%%%%%%7XX|L^^^T^^..      .^^||||,,....::||||:.     .         .....      ..::..                                     
  ::::..       .^^^....TXJT|88|||%%%%%X7X%LLX8X,.....         .^TTT^...^TT||||^  :::...           .^^. .   .::..                             .        
.......:.        ....:_c^J:J8%J%|X%%%%%X%T8,TXXX,,....         ..  ...   .^^^^...........    :    ...       .::..                      ....         : 
..:,,,:...........::78L^,^_8T:||8%%%%TXLX%X%,XJ%%|T,,......,   .::..             ..:...          ..:.        ^^:::,.    ^ .   .          ............ 
.^TT|Y||||||,,..:T.^J%^:T|%%:JX8%%%%XXX8XTXT%X%%XXLT%L,,......  ......           ....:..              .        .^^^^.         ...          ^..........
  .::^^^^.:^^.:T^:|JT,,X|8%%|TJ%%%%%TXTX%LT87T|%%X|7%%XXc,....        .                               ...                                    .........
  ......:^,::|_JcX8T:TX8X7%TLXX%%8%%TTT8XX||TX8|YT|788%%%XL,....                    .....    ...     ..:::::.                         ..       ...  ..
  .....,_.^:||_8%%T|_,||J%L8X%%X8%XXT|XXX8J8X8TXX7878,|%%|X%%X_,,...           ..   ....::.::............::::...  ..                  :               
  ._:Y  ^T_88%8%T88|8|J8%%%%%%%8%%%||X8T%LT%%L7%%X7%L7%8%L,TX|XXX__,..                  .......... .....::..^^                                    .   
. ^^  .:.|8%%8YXXT^JT8%%%%%%%%%%%%%LJX%|%%LT%%%87|X,%%X%%T8%^^TTT%Y|L,..                     .........:^........  ...                                 
 ^_,,_oc|_8TTT^|:^|%X%%T%%%%%%X%%%LT7TTT%7%8L7T%%8L7%%XXJLT%L^:..^^^7%X_::.. .         .   .      ...::::::::::...:::....                   .       . 
.|TJJ%|J8%^:^|^^,||X8%%X8%X%%%X8%%%:LX|||TX%%%%%,TX%L7%J%%XL||,^::::.:|XTJ,,,:............... ......^^^^|^::||^|||,___|::........ ...               ..
.^:J%^J%^^^...^^||TJ%%T8%%|%%%|8%%%JT^^^^^TXX8X%%|TT%L7%87XTX||xc,^.::^^^|||YXX||:...^^..........       ...^^^:||8%XX%%8XL8%%ooc,.. ...            .. 
,,X%_X%LJc:.:||X|_8%%X8%%%_%%|X|%%|X||:^^^:^^TXJ%|%,%:^|%8_|7XL,TTo,.,,..^|T|8XXXL7|,,.........           ..:||^^TXXXT%%%%%%888|TL....................
X8XTJTT7T,||,:|^J%%T8%%TTJ8%T^|J%L|||^.::,:^||T%%LTX7L.^T%%%%L%%%L^T%,^T^:,:TTTT%8%%LTX,....................^^::J,X%J_J%%%8J78L|:T_...____________,...
^|J8^T%,:_XXT:_oTTJT||%|%%%%|:_%%LTX|^T^...:::||%L|%|JL:^:J%%%|8%%L.^T,.:,::::|^||%87%,^||,,...................:.TTT7X%%%%%T8%%8|^TTYTT%%%%%%%%%%%%T%%
|8%X:|_xYTXX%%%%XT|^:7|X%%%T:^8%%L|X|...::|||,XXT^|XX8JJ|||T|:778||Y8888c|::^::..:JT|Y||TT%%%%L,,........:^^^^:::|||||:^^%%%%%%%|:^::|T7T|^T%%%%%77%LT
8%%L8%TX8888%TY|T^..7|JX8%%:|,T%%L:T|..:.::||T8%T|||T%X^||^::^||XX,^TT7%8%c|:::^:.:.:^^^^|L_T|TTT888_|,..........^^^||:,.:%%%%%||,.:|^.TT^^X^%%%XX^^XL
%%%%T||%%%T^||^:..:^_|Y|%%%L^TJ%%X,^|:...:|||8%L||||J%L,||^:...|T|%L:TT|T%,T,|,::::,......^T%%8X__JXT%8L,,,,,.....:^^^^^.:^%%XT||Lc:..::..:L^JX8T,::|T
T%%%:|^%T%|:|^:. ..^X|||X%%8:X|X%%%:J||..:XL|%%%^|LT%%T7||||,,:||||%%L^T|,J88%L,XJ_||L:.. :. :^TT7%%%88%%8XX|J||c,_,:^:::::|7T||JTL::::|:::|:X%%J::::|
JT7||T|T|T::|.  .:::|T|_8T%T7X|T%%%T^|^^..^^||T|T:TY|%:|||,^|||^^^^,%7xLTT||7%%8%8_||T::.... .   ^^^T%%%%%%8%JXX%%8%%8o__||||||7||TXL,:||:^|8%%T^:^::.
T^:TJT_8T::|^^ .._,||J8%|J8^XX,,%^%,^^:     ^^.^|...^:,^X^^:,::,..:^TTTL7Yc,^:^%%87%L:||^......      ^^T%T%X%%%M%%%%%%TTT%%Ac|8_TYL_8^^^^^_8%%T:::.:^.
  .T.J^:.^... .::T__8%TX8%T,8%%%T:JL                  ^      ^  .       ^        TT^^^:^^..::              ^^^Y7TVXL_^^||||||TT|T%8T^.....J%%T7:.^::::
     ^  ...^  .:|88%%|X%%TX8%%T^:X^                                                                                ^   ^T%JXX^TTX|L,,::.:,8%%::::^^::^
              :T|%%%%:X%8T|%T7^^                                                                                           ^^^^^T%T^X|,:^TXXL|::::::,.
  ...... ........^TT^^TT:^7T.._..... .. .. ........ ...... .....  . ... .   .... ...... .....  ....... ..............................TX:::::^T|:.^JLc:
,:,::::,:::.::,,:::::.::,::::::::::..::,..:::::...::,:,::..:::,..:.:,,::::.:.,,:.:,::::.::::...:...:,:::,:,:,::::,:,:::::,.:.:::^^::,:7X,:     ^,:.   
YXXXXTXTcXXXXXX8XXX7XxXXTYcT|TXXXXXX8XJ|XXTT|XXXXXYX|YXXXXXXYYXXXX|XAXXAXXYXXc8XXXXX|XXXXXXXXXxXXYXXTTYYTTTTTJYXXTTTT7T7|X8XxXY^^ ^   _%T^      J8^   
T|||:|TTY|X%X|T|||:|YT:::||TTT%8X88XL7TTT_TT|T%7TT:|8YY|||||T||88T,:::,T^^,,^|Y|||TT,|:|J8T_T|TTTT,_,:^:^:|T7XX_|||T|::::|TT^^^.     .8%...    _8L.   
||,||||:x|:::,,,,J|||||cXc,,:|,7%L,T____,XXTTYT||TT%%XTTX8T|||YXx|T|T^T^X|Jx|:||,|T%T|JX%TTTT|||:J||,,xc,,__|TY:,,:|x:::,,::^^^:...__8%^   ..._8%^    
:^TTTTYXXXXTTTT%||::|JXT%|^TTTTTTT,7%TTTTJ%7T|||X|TTT^::,|_%%|__x,,:..,:Txo,|_8T8::::^TTXoTT_|^T7T^^TTT|_|^^T^^^::TT|^^||c,.^.:,_o%T%T^.. _o8%8T^     
:c:^TY|,oxxoxXTT|,,|+YY+c,x8TX|^^,:::,,,:^^:,_xc7TTT^:::^J8L,::^^^^T^^TTT^:_,:XT^:^::^T%7X_::::^:,::::::::_,XXc:+c:Y:,,,.,|,. .TT^^TT  _.7%T:YT       
|x:^TTTT,J88X%%8||::,,:|TTTJ%T,_,AVTTTTTTT%%%8%%X_L_c,,|:||7%Y_xxxcc,,:|_8XT||,,||_,||c88X,%TTTTTTTTXc,,:^%_TTTXc_,:::_,...^........ .   .... ..      
`,
  `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddddddaaaaaaadddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeeeeaaaaggggaaaadddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaggggggaaaaaaaacccggggggfdddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaadddiiiiieeeeeeeeefeeeeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiifddggggcggggggffeehhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaagggggggcccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaagggcgcccccccchhhhhccciiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiccccccccchhhhhhhheeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggcccccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaagcccccccccccccccgggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaeeeiiiiiiiiicgccgcccccccccccggggggggaaaaaaaaaaaaagggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaeeeeeeiiiccccccggcccccggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaggggggfeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaabbiiiicggggcccccggggggcgggccggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaagggggggggggaaaaaacciiiibfiieeefcccccccgggggcccgggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaagggggggccgggcfffcgggggggggggggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaagggggggggggggggccccccggggggggggciiiiieeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaagcccgggggggcgccccgccccggggggggggggggcggggcciiccccgaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaffffceeeeeieeeeeeeeeeeeeiieeeeeeeeeeeeeeeeeeeeeeeeieeeeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
iiiiiiiiiibfffgggggggcccccccccccccccgggggccgcccccgggccccfggciiiiieeeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
iiiiieeiifbbbiiiiiieebfffbbfffffffeiiiiieeeeeeeeefbddbfgbbieeiiiiiiiieeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
iiiieeeeebiiiiiiiiiibbbdbbdbfbdbbfbiiiiiiieeebbbdddbbddddfeeeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
iiiiciefiiiiiiiiiiifbbgcffgfffiffffggggggggggggffiiifiiccggggggggggggaaaaaaaggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccdiiiiiiiiiiiiiiiiiiiiii
iieeeeeeiiiiiiiiiiccfeeefcgcciiiffieeeiiiiiiiieeeeeeeiiieeeeeeeeiieeaaaaaaaaggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaadddddcccccccciiiiiiiiiiiiiiiiiiiiiii
eeeeeeiiiiiiiiiiicccccccggccggggcciiiiiiiiiiiiieeeeeeeaaaeeeeeeeeeiieeiiiiiiiiieffffeeeiiiiiiiiiiiiiiiiiiiiiiiiiiidddddcccccccciiidaaaddddddddddddiiii
iieeiieiiiccggggggggggggcccciiiccciiiiiiiiiiiiiieeieeeeiiiicccggccgggggaaaaaaaaaaaffeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiicccccgcccciiidddddffffffffffffff
gccciiiiiiieeeeeeeiiiiieeeeeaacccciiiiiiiiiiiieeeiiieeeeeeeeiiieeeeeeeeeeiiiiiiiiiiiiiiiieeeeeeeiiiiiiiiiiiiiiiiiiiiiiiiieeeeeeeeaaaaaaggggggffffddddd
bfcccccccccccgggggaaaaggccciiiiccgggggaaaaaaggccgggggcciiiiiiiiiieeiiieeeeeiiiiiiiiiiiiiiieeeeeeeeeeeiiiiiiiiiiiiiiiiiiiiicccceeeiiiiiiiiiieiccccciidd
cffbgggfffeiiiiiiiiiiiiieeeeiiiccciiiiiiiiiiieeeiiiiicggggggaaaaddceaaggggggggggggggaaaaaaaggcccceeeeeeeiiiiiiiiiiiiiiiiiiicceehhhhhhhhhhhhhhheeeeaaad
iffeiiicgciiiiiiiiiiiiiieefciiieeeeiiiiiiiiiieeeiiiiccgggggggggggggccgggggggggggggggggggaaaaaaaaaeeeeeeeeeeeeeeeeeeiiiiiiiiiiiiiieeiiiiiiiiiieeeeiiiii
iiiiiiiiiiiiiiiiiiiiiiiicccgggggccciiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiieeeeiiiiieeeeeeeiiiiiiiiiiiiiiiiieeeeeeeeeeeeeeeeeeeeiiiiiiiiiiiiiiiiiiicccggggaaa
aaaaaaaeeiiiiiiiiiiiiiccggggggggciciiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiieeeeeeiiiiiiiiiiiiiiiiiiieeeeeeeeeeeeeeeeeeeeiifddgggcaaaaaacccggaaaaaa
aaaaaaaaaaaaaaaaaagggcggcciicccceaggggggggggggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggggggggggggggggggfhhhhhhheeeeiiiiiiii
iiiiiiiiiiiiiiiiieeeeeeeeeeeeeeiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiehhhhhhhcccaaaaaaaaa
aaaaaaaaaaaaaaagggcccheeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddagggaagggggggaaaaaa
aaaaaaaaaaaaaaaaaaagggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaagggggggggggaagggg
gggggggggggggggggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaeiiiiiiiiiiiiii
iiieeeeeeeeeeeeeeeeeeeeeehhhhhheeeeeeeeeeeeeeeeeeeeeeeeeeeeeeheeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeehhhhhheeehhhhhhhhhhhdddggggggaaaaaciiiiiiiiicaaaa
ahhhhhhhhhhhhhehhhhhhhhhhhhhhhffheeeeeeeeeeehheehhhhchhhhhhhhhheeehhhhhhhhhhhhhhhhhhhhhhheehhhhhhhhhhhhhhhhhheeehhhhhhhhhhhhhhhaaaaaaaccaaaaaaaacgaaaa
aahhhhhhhhhhhhhhhhhhhhhhhhhhhhhheehhheeehhheeehhhhheeeeeeeehhhhhhhhhhhhhhhhhhhhhhhhehhheeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhaaaggffiiiiiiiiccaaaaa
aaaaahheeeeehhhchhhhhheeehhhhhhhhhdhcgggggccggggggggghhhhhhfehhhhhhhhhhhheehheeeehhhhhhhhehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiidbfefeiiiiiffffggggggg
hhhhhhhheeeeeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhheehhhhhhhhhhhhhhhhhhhhhhhhhhhccgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhddiiiiiiiidfggggggggggg
gghhhhhhheeeeeeeehhhhhhhhhhhehhdggggggghhhcccbbcheeeeeehhhhheeeeehheehhhhcchhhhhhhhhhhhcceeeeehhhhhhhhhhhhhhhhhhhhhhhheeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
`,
)
