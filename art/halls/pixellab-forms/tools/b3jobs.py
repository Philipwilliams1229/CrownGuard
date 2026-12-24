from b2jobs import *
pad('out/fc_catapult_a/1.png',136,156,'forms/bctr2.png')
J=ed('catapult_bbR','forms/bclog.png',"The same wooden ramp, but the big log is now a giant round barrel painted bright red with black iron hoops and a short rope at its end with a small yellow sparkle. Three small red barrels with black hoops stand where the spare logs were. A red flag.")
J+=ed('catapult_aaR','forms/bctr2.png',"The same trebuchet made monstrous: the counterweight is a huge solid block of grey granite bound in iron, the beams are plated in dark iron, a grey flag, some cracked stones and rubble round the wheels. The long throwing arm and its sling are whole, with empty space above the arm's tip.")
J+=ed('catapult_abR','forms/bctr2.png',"The same trebuchet with a burning stone: charred black timber, the boulder in the sling glows with orange flames, an iron brazier of glowing coals on the base instead of the boulder pile, an orange flag. The long throwing arm and its sling are whole, with empty space above the arm's tip.")
json.dump(J,open('b3.json','w'))
